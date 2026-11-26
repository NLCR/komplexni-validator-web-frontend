// Stavy validace (ValidationState v backendu, validation-manager-service) česky a jejich třída chipu.
// Stav popisuje zpracování balíčku na serveru, ne výsledek validace: "dokončeno" neříká, že je balíček
// validní, proto má neutrální barvu (zelená by mohla svítit i u nevalidního balíčku).

const STATE_LABELS: { [state: string]: string } = {
  READY_FOR_EXTRACTION: 'čeká ve frontě',
  TO_BE_EXTRACTED: 'čeká ve frontě',
  EXTRACTING: 'rozbaluje se',
  READY_FOR_EXECUTION: 'čeká na validaci',
  TO_BE_EXECUTED: 'čeká na validaci',
  EXECUTING: 'validuje se',
  FINISHED: 'dokončeno',
  ERROR: 'chyba',
  CANCELED: 'zrušeno',
  TO_BE_ARCHIVED: 'archivuje se',
  ARCHIVING: 'archivuje se',
  ARCHIVED: 'archivováno',
  TO_BE_DELETED: 'maže se',
  DELETING: 'maže se',
  DELETED: 'smazáno',
};

export function validationStateLabel(state: string | undefined): string {
  return (state && STATE_LABELS[state]) || state || '';
}

export function validationStateClass(state: string | undefined): string {
  switch (state) {
    case 'FINISHED':
      return 'app-state-finished';
    case 'ERROR':
      return 'app-state-error';
    case 'CANCELED':
      return 'app-state-canceled';
    case 'EXTRACTING':
    case 'EXECUTING':
      return 'app-state-running';
    case 'READY_FOR_EXTRACTION':
    case 'TO_BE_EXTRACTED':
    case 'READY_FOR_EXECUTION':
    case 'TO_BE_EXECUTED':
      return 'app-state-waiting';
    default: //archivace, mazani
      return 'app-state-other';
  }
}
