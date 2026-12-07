// Důvod odmítnutí nahrání (POST upload-package a upload-xml v upload-service) česky pro uživatele.
// Backend vrací tělo {"error": "..."}: 403 "quotas reached", 400 "invalid filename" (název neodpovídá
// ^[a-zA-Z0-9_\-\.]+\.zip$), 400 "File size limit exceeded (...)", 401 při neplatném nebo prošlém přihlášení.
// Status 0 znamená, že odpověď nepřišla vůbec (síť, server nedostupný).

export function uploadErrorReason(status: number | undefined, body: any): string {
  const error = errorText(body);
  if (status === 403 && error === 'quotas reached') {
    return 'máte vyčerpanou kvótu validací. Počkejte, až některé validace skončí nebo budou smazány.';
  }
  if (status === 400 && error === 'invalid filename') {
    return 'název souboru smí obsahovat jen písmena bez diakritiky, číslice, podtržítko, pomlčku a tečku '
      + 'a musí končit „.zip“. Soubor přejmenujte a nahrajte znovu.';
  }
  if (status === 400 && error?.startsWith('File size limit exceeded')) {
    return 'soubor je větší, než server povoluje.';
  }
  if (status === 401) {
    return 'přihlášení vypršelo nebo není platné. Přihlaste se znovu.';
  }
  if (status === 0) {
    return 'server neodpověděl. Zkuste to prosím později.';
  }
  return `chyba serveru (HTTP ${status}).`;
}

// Tělo chyby: objekt z JSON odpovědi, nebo text (když HttpClient JSON nerozpoznal).
function errorText(body: any): string | undefined {
  if (body && typeof body === 'object' && typeof body.error === 'string') {
    return body.error;
  }
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return typeof parsed?.error === 'string' ? parsed.error : undefined;
    } catch (e) {
      return undefined;
    }
  }
  return undefined;
}
