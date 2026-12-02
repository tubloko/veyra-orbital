import { describe, expect, it } from 'vitest';
import { parseStepId, resolveStep } from './resolve-step';

const confirmation = { reference: 'VO-ABC234' };

describe('parseStepId', () => {
  it('reads a known step and falls back to the first one', () => {
    expect(parseStepId('guests')).toBe('guests');
    expect(parseStepId('nonsense')).toBe('date');
    expect(parseStepId(null)).toBe('date');
  });
});

describe('resolveStep', () => {
  it('always allows the first step', () => {
    expect(resolveStep('date', {})).toBe('date');
    expect(resolveStep('date', { missionId: 'vo-01', cabinId: 'pair' })).toBe('date');
  });

  it('sends a visitor without a departure back to the first step', () => {
    expect(resolveStep('cabin', {})).toBe('date');
    expect(resolveStep('guests', { cabinId: 'solo' })).toBe('date');
  });

  it('sends a visitor without a cabin to the cabin step', () => {
    expect(resolveStep('guests', { missionId: 'vo-01' })).toBe('cabin');
    expect(resolveStep('cabin', { missionId: 'vo-01' })).toBe('cabin');
  });

  it('allows the guest step once a departure and a cabin are chosen', () => {
    expect(resolveStep('guests', { missionId: 'vo-01', cabinId: 'solo' })).toBe('guests');
  });

  it('shows the confirmation only when there is one', () => {
    expect(resolveStep('confirmation', { missionId: 'vo-01', cabinId: 'solo' })).toBe('guests');
    expect(resolveStep('confirmation', {})).toBe('date');
    expect(resolveStep('confirmation', { confirmation })).toBe('confirmation');
  });

  it('does not jump to the confirmation from an earlier step', () => {
    expect(resolveStep('guests', { confirmation })).toBe('date');
  });
});
