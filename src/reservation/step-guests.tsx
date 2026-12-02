import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { RadioGroup } from '@/components/radio-group';
import { RadioRow } from '@/components/radio-row';
import { TextAreaField } from '@/components/text-area-field';
import { TextField } from '@/components/text-field';
import { cabins, type CabinId } from '@/config/cabins';
import { reservationCopy } from '@/config/reservation';
import { CabinChoice } from './cabin-choice';
import {
  guestFieldNames,
  guestFormSchema,
  type GuestFormOutput,
  type GuestFormValues,
} from './guest-form-schema';
import type { ConfirmedReservation } from './interpret-reservation-response';
import type { Mission } from './missions-client';
import { updateProgress, type GuestDraft, type ReservationProgress } from './reservation-progress';
import { ReservationSummary } from './reservation-summary';
import {
  canStartSubmission,
  chooseSubmissionId,
  planAfterOutcome,
  restoreSubmissionState,
  type SubmissionPhase,
} from './submission-plan';
import { submitReservation } from './submit-reservation';

type StepGuestsProps = {
  mission: Mission;
  missions: readonly Mission[];
  cabinId: CabinId;
  progress: ReservationProgress;
  notice: string | undefined;
  onChooseCabin: (cabinId: CabinId) => void;
  onConfirmed: (reservation: ConfirmedReservation) => void;
  onCabinUnavailable: (cabinId: CabinId) => void;
};

type FocusTarget = 'button' | 'message' | (typeof guestFieldNames)[number];

function toGuestDraft(values: Partial<GuestFormValues>): GuestDraft {
  return {
    fullName: values.fullName ?? '',
    email: values.email ?? '',
    phone: values.phone ?? '',
    notes: values.notes ?? '',
    guestCount: values.guestCount ?? 1,
    trainingConsent: values.trainingConsent ?? false,
  };
}

export function StepGuests({
  mission,
  missions,
  cabinId,
  progress,
  notice,
  onChooseCabin,
  onConfirmed,
  onCabinUnavailable,
}: StepGuestsProps) {
  const cabin = cabins.find(({ id }) => id === cabinId);
  const maximumOccupancy = cabin?.maximumOccupancy ?? 1;

  const [defaultValues] = useState<GuestFormValues>(() => ({
    submissionId: chooseSubmissionId(progress.submissionId, () => crypto.randomUUID()),
    missionId: mission.id,
    cabinId,
    guestCount: progress.guest?.guestCount ?? 1,
    fullName: progress.guest?.fullName ?? '',
    email: progress.guest?.email ?? '',
    phone: progress.guest?.phone ?? '',
    notes: progress.guest?.notes ?? '',
    trainingConsent: progress.guest?.trainingConsent ?? false,
  }));
  const { register, handleSubmit, control, setValue, setError, setFocus, subscribe, formState } =
    useForm<GuestFormValues, undefined, GuestFormOutput>({
      resolver: zodResolver(guestFormSchema),
      mode: 'onTouched',
      defaultValues,
    });
  const { errors } = formState;
  const guestCount = useWatch({ control, name: 'guestCount' });

  const [restoredState] = useState(() => restoreSubmissionState(progress.isSubmissionReceived));
  const [phase, setPhase] = useState<SubmissionPhase>(restoredState.phase);
  const [message, setMessage] = useState(restoredState.message);
  const isSubmittingReference = useRef(false);
  const submitButtonReference = useRef<HTMLButtonElement>(null);
  const messageReference = useRef<HTMLParagraphElement>(null);
  const focusTargetReference = useRef<FocusTarget>('button');
  const previousPhaseReference = useRef<SubmissionPhase>(restoredState.phase);
  const isSubmitting = phase === 'submitting';
  const isLocked = isSubmitting || phase === 'received';

  useEffect(() => {
    setValue('cabinId', cabinId);
    if (maximumOccupancy < 2) {
      setValue('guestCount', 1);
    }
  }, [cabinId, maximumOccupancy, setValue]);

  useEffect(() => {
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        updateProgress((current) => ({ ...current, guest: toGuestDraft(values) }));
      },
    });
  }, [subscribe]);

  useEffect(() => {
    const wasSubmitting = previousPhaseReference.current === 'submitting';
    previousPhaseReference.current = phase;
    if (!wasSubmitting || phase === 'submitting') {
      return;
    }
    if (focusTargetReference.current === 'message') {
      messageReference.current?.focus();
    } else if (focusTargetReference.current === 'button') {
      submitButtonReference.current?.focus();
    } else {
      setFocus(focusTargetReference.current);
    }
  }, [phase, setFocus]);

  async function submit(values: GuestFormOutput) {
    if (isSubmittingReference.current || !canStartSubmission(phase)) {
      return;
    }
    isSubmittingReference.current = true;
    setPhase('submitting');
    setMessage(undefined);
    updateProgress((current) => ({ ...current, submissionId: values.submissionId }));

    const outcome = await submitReservation({
      submissionId: values.submissionId,
      missionId: values.missionId,
      cabinId: values.cabinId,
      guestCount: values.guestCount,
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      notes: values.notes,
    });
    isSubmittingReference.current = false;

    const plan = planAfterOutcome(outcome, { maximumOccupancy });
    focusTargetReference.current = 'button';
    switch (plan.kind) {
      case 'confirm':
        onConfirmed(plan.reservation);
        return;
      case 'return_to_cabin':
        onCabinUnavailable(values.cabinId);
        return;
      case 'fix_fields':
        for (const { name, message: fieldMessage } of plan.fieldErrors) {
          setError(name, { type: 'server', message: fieldMessage });
        }
        focusTargetReference.current = plan.fieldErrors[0]?.name ?? 'button';
        setMessage(plan.generalMessage);
        setPhase('idle');
        return;
      case 'received':
        focusTargetReference.current = 'message';
        updateProgress((current) => ({ ...current, isSubmissionReceived: true }));
        setMessage(plan.message);
        setPhase('received');
        return;
      case 'retry':
        setMessage(plan.message);
        setPhase('failed');
        return;
    }
  }

  const buttonLabel = phase === 'failed' ? reservationCopy.retrySubmit : reservationCopy.submit;

  return (
    <>
      <ReservationSummary mission={mission}>
        <CabinChoice
          mission={mission}
          missions={missions}
          selectedCabinId={cabinId}
          onChoose={onChooseCabin}
          message={notice}
          variant="summary"
          isDisabled={isLocked}
        />
      </ReservationSummary>
      <form
        noValidate
        onSubmit={(event) => handleSubmit(submit)(event)}
        className="grid max-w-form gap-xl lg:col-start-2 motion-full:animate-panel-rise"
      >
        <fieldset disabled={isLocked} className="grid min-w-0 gap-xl">
          <legend className="sr-only">Lead guest</legend>
          <TextField
            {...register('fullName')}
            label={reservationCopy.fullName}
            hint={reservationCopy.fullNameHint}
            error={errors.fullName?.message}
            autoComplete="name"
            required
          />
          <TextField
            {...register('email')}
            label={reservationCopy.email}
            type="email"
            error={errors.email?.message}
            autoComplete="email"
            required
          />
          <TextField
            {...register('phone')}
            label={reservationCopy.phone}
            isOptional
            type="tel"
            hint={reservationCopy.phoneHint}
            error={errors.phone?.message}
            autoComplete="tel"
          />
          {maximumOccupancy > 1 ? (
            <RadioGroup legend={reservationCopy.guestsLegend} message={errors.guestCount?.message}>
              {reservationCopy.guestCountOptions.map((option) => (
                <RadioRow
                  key={option.value}
                  name="guestCount"
                  value={option.value}
                  checked={guestCount === option.value}
                  onChange={() => setValue('guestCount', option.value, { shouldValidate: true })}
                  title={option.label}
                />
              ))}
            </RadioGroup>
          ) : null}
          <TextAreaField
            {...register('notes')}
            label={reservationCopy.notes}
            isOptional
            hint={reservationCopy.notesHint}
            error={errors.notes?.message}
          />
          <Checkbox
            {...register('trainingConsent')}
            label={reservationCopy.trainingConsent}
            error={errors.trainingConsent?.message}
          />
        </fieldset>
        <div className="grid justify-items-start gap-lg">
          <p
            ref={messageReference}
            tabIndex={-1}
            role="status"
            className="text-navigation text-ember empty:hidden"
          >
            {message}
          </p>
          {phase === 'received' ? null : (
            <Button
              variant={isSubmitting ? 'loading' : 'primary'}
              type="submit"
              buttonRef={submitButtonReference}
            >
              {isSubmitting ? reservationCopy.holding(cabin?.name ?? '') : buttonLabel}
            </Button>
          )}
          <p className="max-w-measure text-navigation text-bone-muted">
            {reservationCopy.assurance}
          </p>
          <p role="status" className="sr-only">
            {isSubmitting ? reservationCopy.holdingAnnouncement(cabin?.name ?? '') : ''}
          </p>
        </div>
      </form>
    </>
  );
}
