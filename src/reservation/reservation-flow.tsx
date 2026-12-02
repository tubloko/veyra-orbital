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
import { StepDeparture } from './step-departure';
import { useReservationProgress } from './reservation-progress';
import { useMissions } from './use-missions';

function createStepHref(stepId: StepId): string {
  return `${reservationPath}?step=${stepId}`;
}

function parseCabinId(value: string | null): CabinId | undefined {
  return cabins.find(({ id }) => id === value)?.id;
}

export function ReservationFlow() {
  const router = useRouter();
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
  const previousStep = useRef(step);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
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
  }, [router, searchParams, step, updateProgress]);

  useEffect(() => {
    if (previousStep.current !== step) {
      previousStep.current = step;
      titleReference.current?.focus();
      setAnnouncement(`Step ${stepIndex + 1} of ${reservationSteps.length}. ${stepTitle}`);
    }
  }, [step, stepIndex, stepTitle]);

  function goToStep(nextStep: StepId) {
    router.push(createStepHref(nextStep));
  }

  function renderStep() {
    if (missionsState.status !== 'ready') {
      return <MissionsStatus status={missionsState.status} onRetry={reloadMissions} />;
    }
    if (step === 'date' || mission === undefined) {
      return (
        <StepDeparture
          missions={missionsState.missions}
          selectedMissionId={progress.missionId}
          onChoose={(missionId) => updateProgress((current) => ({ ...current, missionId }))}
          onContinue={() => goToStep('cabin')}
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
          notice={
            soldOutCabinId === undefined
              ? undefined
              : describeSoldOutNotice(soldOutCabinId, mission, missionsState.missions)
          }
          onChoose={(cabinId) => updateProgress((current) => ({ ...current, cabinId }))}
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
