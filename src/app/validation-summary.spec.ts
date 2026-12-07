import { problemCountClass, problemCountText, summaryExpected, summaryOptional, verdictClass, verdictLabel } from './validation-summary';

// Očekávané texty podle desktopové aplikace (ResultTexts: „1 chyba“, „2 chyby“, „5 chyb“, „0 chyb“, „1 varování“,
// „1 informace“, „2 informace“, „5 informací“, „0 informací“) a zadání balíku 2 (C1).
describe('validation-summary', () => {
  it('chyby: tvary podle počtu včetně krajů 1, 2, 4, 5 a 0', () => {
    expect(problemCountText('ERROR', 0)).toBe('0 chyb');
    expect(problemCountText('ERROR', 1)).toBe('1 chyba');
    expect(problemCountText('ERROR', 2)).toBe('2 chyby');
    expect(problemCountText('ERROR', 4)).toBe('4 chyby');
    expect(problemCountText('ERROR', 5)).toBe('5 chyb');
    expect(problemCountText('ERROR', 9)).toBe('9 chyb');
    expect(problemCountText('ERROR', 22)).toBe('22 chyb');
  });

  it('varování: slovo se nemění', () => {
    expect(problemCountText('WARNING', 0)).toBe('0 varování');
    expect(problemCountText('WARNING', 1)).toBe('1 varování');
    expect(problemCountText('WARNING', 47)).toBe('47 varování');
  });

  it('informace: tvary podle počtu', () => {
    expect(problemCountText('INFO', 0)).toBe('0 informací');
    expect(problemCountText('INFO', 1)).toBe('1 informace');
    expect(problemCountText('INFO', 2)).toBe('2 informace');
    expect(problemCountText('INFO', 4)).toBe('4 informace');
    expect(problemCountText('INFO', 5)).toBe('5 informací');
    expect(problemCountText('INFO', 293)).toBe('293 informací');
  });

  it('barva počtu: úroveň jen u nenulového, nula šedě', () => {
    expect(problemCountClass('ERROR', 1)).toBe('app-count-error');
    expect(problemCountClass('ERROR', 0)).toBe('app-count-zero');
    expect(problemCountClass('WARNING', 1)).toBe('app-count-warning');
    expect(problemCountClass('WARNING', 0)).toBe('app-count-zero');
    expect(problemCountClass('INFO', 1)).toBe('app-count-info');
    expect(problemCountClass('INFO', 0)).toBe('app-count-zero');
  });

  it('verdikt: VALID validní zeleně, INVALID nevalidní červeně, jiný nebo chybějící bez štítku', () => {
    expect(verdictLabel('VALID')).toBe('Validní');
    expect(verdictClass('VALID')).toBe('app-verdict-valid');
    expect(verdictLabel('INVALID')).toBe('Nevalidní');
    expect(verdictClass('INVALID')).toBe('app-verdict-invalid');
    expect(verdictLabel(undefined)).toBeUndefined();
    expect(verdictLabel('UNKNOWN')).toBeUndefined();
  });

  it('souhrn se načítá u stavů, kdy protokol existuje (dokončeno, archivace) nebo existovat může (chyba)', () => {
    for (const s of ['FINISHED', 'TO_BE_ARCHIVED', 'ARCHIVING', 'ARCHIVED', 'ERROR']) {
      expect(summaryExpected(s)).withContext(s).toBeTrue();
    }
    for (const s of ['READY_FOR_EXTRACTION', 'EXTRACTING', 'EXECUTING', 'CANCELED', 'TO_BE_DELETED', 'DELETED', undefined]) {
      expect(summaryExpected(s)).withContext(String(s)).toBeFalse();
    }
  });

  it('chybějící souhrn je běžný jen ve stavu chyba', () => {
    expect(summaryOptional('ERROR')).toBeTrue();
    for (const s of ['FINISHED', 'TO_BE_ARCHIVED', 'ARCHIVING', 'ARCHIVED', 'EXECUTING', 'CANCELED', undefined]) {
      expect(summaryOptional(s)).withContext(String(s)).toBeFalse();
    }
  });
});
