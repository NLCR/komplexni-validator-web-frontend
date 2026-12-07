import { uploadErrorReason } from './upload-error';

// Očekávané hodnoty: chybová těla podle upload-service (EndpointUploadPackage.java, EndpointUploadXml.java),
// hlášky podle zadání noční revize 2026-12-07 (důvod odmítnutí česky místo obecné „Chyba při nahrávání“).
describe('uploadErrorReason', () => {
  const QUOTA = 'máte vyčerpanou kvótu validací. Počkejte, až některé validace skončí nebo budou smazány.';
  const NAME = 'název souboru smí obsahovat jen písmena bez diakritiky, číslice, podtržítko, pomlčku a tečku '
    + 'a musí končit „.zip“. Soubor přejmenujte a nahrajte znovu.';
  const SIZE = 'soubor je větší, než server povoluje.';
  const LOGIN = 'přihlášení vypršelo nebo není platné. Přihlaste se znovu.';

  it('403 quotas reached -> kvóta', () => {
    expect(uploadErrorReason(403, { error: 'quotas reached' })).toBe(QUOTA);
  });

  it('403 s jiným textem není kvóta', () => {
    expect(uploadErrorReason(403, { error: 'something else' })).toBe('chyba serveru (HTTP 403).');
  });

  it('400 invalid filename -> pravidla názvu', () => {
    expect(uploadErrorReason(400, { error: 'invalid filename' })).toBe(NAME);
  });

  it('tělo jako text JSON (HttpClient ho neparsoval) se přečte také', () => {
    expect(uploadErrorReason(400, '{"error":"invalid filename"}')).toBe(NAME);
  });

  it('400 překročená velikost se pozná podle začátku textu', () => {
    expect(uploadErrorReason(400, { error: 'File size limit exceeded (max 104857600 bytes, read 104858624 bytes so far)' })).toBe(SIZE);
  });

  it('400 s neznámým textem a neparsovatelné tělo -> obecná chyba se statusem', () => {
    expect(uploadErrorReason(400, { error: 'invalid something' })).toBe('chyba serveru (HTTP 400).');
    expect(uploadErrorReason(400, '<html>Bad Request</html>')).toBe('chyba serveru (HTTP 400).');
    expect(uploadErrorReason(400, null)).toBe('chyba serveru (HTTP 400).');
  });

  it('kvóta a název jen u svého statusu', () => {
    expect(uploadErrorReason(400, { error: 'quotas reached' })).toBe('chyba serveru (HTTP 400).');
    expect(uploadErrorReason(403, { error: 'invalid filename' })).toBe('chyba serveru (HTTP 403).');
  });

  it('401 bez ohledu na tělo -> přihlášení', () => {
    expect(uploadErrorReason(401, { errorMessage: 'JWT expired' })).toBe(LOGIN);
    expect(uploadErrorReason(401, undefined)).toBe(LOGIN);
  });

  it('status 0 (bez odpovědi) -> server neodpověděl', () => {
    expect(uploadErrorReason(0, undefined)).toBe('server neodpověděl. Zkuste to prosím později.');
  });

  it('500 -> obecná chyba se statusem', () => {
    expect(uploadErrorReason(500, { errorMessage: 'x' })).toBe('chyba serveru (HTTP 500).');
  });
});
