'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SectionHeader } from '@/components/section-header';
import { StepIndicator } from '@/components/step-indicator';
import { cabins, type CabinId } from '@/config/cabins';
import {
  reservationCopy,
  reservationPath,
  reservationSteps,
  type StepId,
} from '@/config/reservation';
import { reconcileWithMissions } from './availability';
import { MissionsStatus } from './missions-status';
import { parseStepId, resolveStep } from './resolve-step';
import { describeSoldOutNotice } from './sold-out-notice';
import { ReservationSummary } from './reservation-summary';
import { StepCabin } from './step-cabin';
import { StepConfirmation } from './step-confirmation';
import { StepDeparture } from './step-departure';
import { StepGuests } from './step-guests';
import type { ConfirmedReservation } from './interpret-reservation-response';
import { useReservationProgress } from './reservation-progress';
import { useIsClient } from './use-is-client';
import { useMissions } from './use-missions';

function createStepHref(stepId: StepId): string {
  return `${reservationPath}?step=${stepId}`;
}

function parseCabinId(value: string | null): CabinId | undefined {
  return cabins.find(({ id }) => id === value)?.id;
}

export function ReservationFlow() {
  const router = useRouter();
  const isClient = useIsClient();
  const searchParams = useSearchParams();
  const { progress: storedProgress, updateProgress } = useReservationProgress();
  const { state: missionsState, reload: reloadMissions } = useMissions();
  const missions = missionsState.status === 'ready' ? missionsState.missions : undefined;

  const { progress, soldOutCabinId } =
    missions === undefined
      ? { progress: storedProgress, soldOutCabinId: undefined }
      : reconcileWithMissions(storedProgress, missions);
  const step = resolveStep(parseStepId(searchParams.get('step')), progress);
  const stepIndex = reservationSteps.findIndex(({ id }) => id === step);
  const stepTitle = reservationSteps[stepIndex]?.title ?? '';
  const mission = missions?.find(({ id }) => id === progress.missionId);

  const titleReference = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef<StepId | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [unavailableCabinId, setUnavailableCabinId] = useState<CabinId>();

  useEffect(() => {
    if (!isClient) {
      return;
    }
    const cabinParameter = searchParams.get('cabin');
    if (cabinParameter !== null) {
      const cabinId = parseCabinId(cabinParameter);
      if (cabinId !== undefined) {
        updateProgress((current) => ({ ...current, cabinId }));
      }
    }
    if (cabinParameter !== null || searchParams.get('step') !== step) {
      router.replace(createStepHref(step));
    }
  }, [isClient, router, searchParams, step, updateProgress]);

  useEffect(() => {
    if (!isClient) {
      return;
    }
    const isFirstStep = previousStep.current === null;
    const hasChanged = previousStep.current !== step;
    previousStep.current = step;
    if (hasChanged && !isFirstStep) {
      titleReference.current?.focus();
      setAnnouncement(`Step ${stepIndex + 1} of ${reservationSteps.length}. ${stepTitle}`);
    }
  }, [isClient, step, stepIndex, stepTitle]);

  function goToStep(nextStep: StepId) {
    router.push(createStepHref(nextStep));
  }

  function chooseCabin(cabinId: CabinId) {
    setUnavailableCabinId(undefined);
    updateProgress((current) => ({ ...current, cabinId }));
  }

  function confirm(reservation: ConfirmedReservation) {
    if (mission === undefined) {
      return;
    }
    updateProgress((current) => ({
      ...current,
      confirmation: {
        ...reservation,
        departsOn: mission.departsOn,
        returnsOn: mission.returnsOn,
      },
    }));
    goToStep('confirmation');
  }

  function returnToCabinChoice(cabinId: CabinId) {
    setUnavailableCabinId(cabinId);
    updateProgress((current) => ({ ...current, cabinId: undefined }));
    reloadMissions();
    router.replace(createStepHref('cabin'));
  }

  const noticeCabinId = soldOutCabinId ?? unavailableCabinId;
  const notice =
    noticeCabinId === undefined || mission === undefined || missions === undefined
      ? undefined
      : describeSoldOutNotice(noticeCabinId, mission, missions);

  function renderStep() {
    if (step === 'confirmation' && progress.confirmation !== undefined) {
      return <StepConfirmation confirmation={progress.confirmation} />;
    }
    if (missionsState.status !== 'ready') {
      return <MissionsStatus status={missionsState.status} onRetry={reloadMissions} />;
    }
    if (step === 'date' || mission === undefined) {
      return (
        <StepDeparture
          missions={missionsState.missions}
          selectedMissionId={progress.missionId}
          onChoose={(missionId) =>
            updateProgress((current) => ({ ...current, missionId, confirmation: undefined }))
          }
          onContinue={() => goToStep('cabin')}
        />
      );
    }
    if (step === 'guests' && progress.cabinId !== undefined) {
      return (
        <StepGuests
          mission={mission}
          missions={missionsState.missions}
          cabinId={progress.cabinId}
          progress={progress}
          notice={notice}
          onChooseCabin={chooseCabin}
          onConfirmed={confirm}
          onCabinUnavailable={returnToCabinChoice}
        />
      );
    }
    return (
      <>
        <ReservationSummary mission={mission} />
        <StepCabin
          mission={mission}
          missions={missionsState.missions}
          selectedCabinId={progress.cabinId}
          notice={notice}
          onChoose={chooseCabin}
          onContinue={() => goToStep('guests')}
        />
      </>
    );
  }

  return (
    <div className="grid gap-3xl">
      <SectionHeader
        label={reservationCopy.headerLabel(stepIndex + 1)}
        title={stepTitle}
        headingLevel={1}
        headingRef={titleReference}
      />
      <StepIndicator
        label={reservationCopy.stepIndicatorLabel}
        steps={reservationSteps.map(({ label }) => label)}
        currentIndex={stepIndex}
      />
      <div className="grid gap-3xl lg:grid-cols-[5fr_7fr] lg:gap-x-gutter">{renderStep()}</div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
