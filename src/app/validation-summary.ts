// Výsledek validace balíčku pro detail a přehled: verdikt a počty problémů podle úrovně ze souhrnu protokolu XML
// (result-service GET /results/{id}/summary). Vzhled jako v desktopové aplikaci (ResultHeader, ResultTexts, base.css):
// verdikt jako plný štítek (validní zelený, nevalidní červený), počty jako světlé štítky v barvě úrovně, nula šedě.

export interface ValidationSummary {
  verdict?: 'VALID' | 'INVALID' | string;
  problems?: { total: number; ERROR: number; WARNING: number; INFO: number };
}

export type ProblemLevel = 'ERROR' | 'WARNING' | 'INFO';

// Protokol XML vzniká po dokončení validace a zůstává i po archivaci (archivace maže jen balíček).
const STATES_WITH_PROTOCOL = ['FINISHED', 'TO_BE_ARCHIVED', 'ARCHIVING', 'ARCHIVED'];

// Ve stavu chyba protokol být může a nemusí: validátor ho vytvoří i u balíčku, u kterého nejde určit typ dokumentu
// a verzi DMF (dva soubory METS, chybějící info apod.), ale ne když validace vůbec nezačala (např. chyba rozbalení).
const STATES_WITH_POSSIBLE_PROTOCOL = ['ERROR'];

// má se souhrn zkusit načíst
export function summaryExpected(state: string | undefined): boolean {
  return !!state && (STATES_WITH_PROTOCOL.includes(state) || STATES_WITH_POSSIBLE_PROTOCOL.includes(state));
}

// chybějící souhrn je v tomto stavu běžný a nehlásí se jako „výsledek není k dispozici“
export function summaryOptional(state: string | undefined): boolean {
  return !!state && STATES_WITH_POSSIBLE_PROTOCOL.includes(state);
}

export function verdictLabel(verdict: string | undefined): string | undefined {
  switch (verdict) {
    case 'VALID':
      return 'Validní';
    case 'INVALID':
      return 'Nevalidní';
    default:
      return undefined;
  }
}

export function verdictClass(verdict: string | undefined): string {
  return verdict === 'VALID' ? 'app-verdict-valid' : 'app-verdict-invalid';
}

// „1 chyba“, „2 chyby“, „5 chyb“, „0 chyb“; „1 varování“ (slovo se nemění); „1 informace“, „2 informace“, „5 informací“
export function problemCountText(level: ProblemLevel, count: number): string {
  switch (level) {
    case 'ERROR':
      return count + ' ' + plural(count, 'chyba', 'chyby', 'chyb');
    case 'WARNING':
      return count + ' varování';
    case 'INFO':
      return count + ' ' + plural(count, 'informace', 'informace', 'informací');
  }
}

// Barva úrovně jen u nenulového počtu, nula šedě (desktop: ResultTexts.countBadgeClass).
export function problemCountClass(level: ProblemLevel, count: number): string {
  if (count <= 0) {
    return 'app-count-zero';
  }
  switch (level) {
    case 'ERROR':
      return 'app-count-error';
    case 'WARNING':
      return 'app-count-warning';
    case 'INFO':
      return 'app-count-info';
  }
}

function plural(count: number, one: string, few: string, many: string): string {
  if (count === 1) {
    return one;
  } else if (count >= 2 && count <= 4) {
    return few;
  }
  return many;
}
