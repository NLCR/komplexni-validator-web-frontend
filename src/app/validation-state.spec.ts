import { validationStateClass, validationStateLabel } from './validation-state';

// Všechny stavy ValidationState z backendu (validation-manager-service).
const ALL_STATES = ['READY_FOR_EXTRACTION', 'TO_BE_EXTRACTED', 'EXTRACTING', 'READY_FOR_EXECUTION', 'TO_BE_EXECUTED',
  'EXECUTING', 'FINISHED', 'ERROR', 'CANCELED', 'TO_BE_ARCHIVED', 'ARCHIVING', 'ARCHIVED', 'TO_BE_DELETED', 'DELETING', 'DELETED'];

describe('validation-state', () => {
  it('translates every backend state to Czech', () => {
    expect(validationStateLabel('READY_FOR_EXTRACTION')).toBe('čeká ve frontě');
    expect(validationStateLabel('EXTRACTING')).toBe('rozbaluje se');
    expect(validationStateLabel('EXECUTING')).toBe('validuje se');
    expect(validationStateLabel('FINISHED')).toBe('dokončeno');
    expect(validationStateLabel('ERROR')).toBe('chyba');
    expect(validationStateLabel('CANCELED')).toBe('zrušeno');
    expect(validationStateLabel('ARCHIVED')).toBe('archivováno');
    expect(validationStateLabel('DELETED')).toBe('smazáno');
    for (const state of ALL_STATES) {
      expect(validationStateLabel(state)).not.toBe(state);
    }
  });

  it('shows an unknown state as it is', () => {
    expect(validationStateLabel('NECO_NOVEHO')).toBe('NECO_NOVEHO');
    expect(validationStateLabel(undefined)).toBe('');
  });

  it('FINISHED is neutral, never green, because the state says nothing about the validation result', () => {
    expect(validationStateClass('FINISHED')).toBe('app-state-finished');
    expect(validationStateClass('FINISHED')).not.toContain('success');
  });

  it('keeps the other classes', () => {
    expect(validationStateClass('ERROR')).toBe('app-state-error');
    expect(validationStateClass('CANCELED')).toBe('app-state-canceled');
    expect(validationStateClass('EXECUTING')).toBe('app-state-running');
    expect(validationStateClass('TO_BE_EXECUTED')).toBe('app-state-waiting');
    expect(validationStateClass('ARCHIVED')).toBe('app-state-other');
  });
});
