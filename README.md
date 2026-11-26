# Komplexní validátor – webový frontend

Webové rozhraní nad [Komplexním validátorem](https://github.com/NLCR/komplexni-validator) – nástrojem pro validaci balíčků, které jsou výsledkem digitalizace knihovních fondů, a balíčků elektronických publikací podle [standardů DMF](https://standardy.ndk.cz/ndk/standardy-digitalizace/metadata).

Frontend komunikuje s backendem složeným z mikroslužeb: [komplexni-validator-web-backend](https://github.com/NLCR/komplexni-validator-web-backend).

## Technologie

- [Angular](https://angular.io/) 15, [Angular Material](https://material.angular.io/)
- Přihlašování přes Google účet ([@abacritt/angularx-social-login](https://github.com/abacritt/angularx-social-login))

## Funkce

| Stránka | Cesta | Přístup |
|---|---|---|
| Informace o projektu, přihlášení | `/about` | veřejné |
| Validace jednoho XML souboru | `/validations/xml` | přihlášený uživatel |
| Validace balíčku (PSP) | `/validations/package/new` | přihlášený uživatel |
| Přehled validací a jejich výsledků | `/validations/package`, `/validations/package/:id` | přihlášený uživatel |
| Profil uživatele | `/user` | přihlášený uživatel |
| Správa kvót | `/quotas` | admin |
| Správa uživatelů | `/users` | admin |

Přístup na routy hlídá `AuthGuardService` (`src/app/services/auth-guard.service.ts`); při odepření přístupu přesměruje na `/about`.

## Rozdíl oproti desktopové aplikaci a CLI

Backend spouští validátor s vypnutými externími nástroji (ImageMagick, JHOVE, Jpylyzer, Kakadu, MP3val, shntool, Checkmate, veraPDF, EPUBCheck, viz `ExecutionJob` v backendu). Web proto neověřuje obsah obrazových a zvukových souborů, PDF a EPUB a jeho výsledek se může lišit od desktopové aplikace nebo CLI se zapnutými nástroji. Uživatel se to dozví na stránce O aplikaci (odkaz v liště) a v textu nad formulářem nové validace; texty je třeba upravit, pokud se na serveru nástroje zapnou.

## Autentizace

1. Uživatel se přihlásí Google účtem (tlačítko na stránce `/about`).
2. Google ID token se ukládá v `localStorage` a posílá se v hlavičce `Authorization: Bearer <token>` na všechny požadavky (`AuthInterceptor`).
3. Backend (user-service, `PUT /kv-user-service/api/users/authenticated`) token ověří a vrátí uživatele včetně příznaků `admin` a `verified`.
4. Při startu aplikace obnovuje session `InitializerService` z `localStorage`.

## Konfigurace

URL backendu (`adminApiBaseUrl`) se nastavuje přes Angular environments v `src/environments/`:

| Soubor | Konfigurace buildu | Backend |
|---|---|---|
| `environment.ts` | `development` (výchozí pro `npm start`) | `http://localhost:8181` |
| `environment.nkp.ts` | `production-nkp` | `https://api.validator.nkp.cz` |
| `environment.trinera.ts` | `production-trinera` | `https://api.validator.trinera.cloud` |

Aplikace hodnoty čte přes `AppSettingsService` (`src/app/services/app-settings.service.ts`).

## Katalog typů dokumentů a verzí DMF

Výběr typu balíčku, verze DMF a profilu metadat (validace balíčku i validace XML) čte `src/app/dmf-catalog.ts`. Soubor se neupravuje ručně, generuje se z konfigurace validátoru (adresář `validatorConfig` s podadresářem `fDMF`):

```bash
node tools/generate-dmf-catalog.mjs ../komplexni-validator/modules/sharedModule/src/main/resources/nkp/pspValidator/shared/validatorConfig
```

- Typy: monografie (`mon`), periodika (`per`), jednotky fondu (`fdu`), e-monografie (`emo`), e-periodika (`epe`), skládaná e-periodika (`sep`), zvukové dokumenty (`adg`, `adf`, `adi`, `adn`) a datové disky (`dad`). Zkratka je zároveň zkratkou v CLI parametrech validátoru `--preferred-dmf-<typ>-version` / `--forced-dmf-<typ>-version`, backend ji předává bez kontroly. Nový typ se doplní do `DMF_TYPE_DEFS` v generátoru, adresář fDMF s neznámou předponou generátor odmítne.
- Názvy typů, jejich skupiny (Tištěné dokumenty, E-publikace, Zvuk, Ostatní) a výchozí verze jsou v `DMF_TYPE_DEFS` a odpovídají desktopové aplikaci 3.0 (`Dmf.Type.toString()` v `Dmf.java`, `DocumentTypes.Group` v `DocumentTypes.java`, `DEFAULT_*_VERSION` v `DmfDetector.java`). Při jejich změně ve validátoru je třeba upravit i tabulku v generátoru; generátor ověří, že výchozí verze existuje mezi adresáři fDMF.
- Verze jsou názvy adresářů `fDMF/<typ>_<verze>` seřazené od nejnovější. Uživateli se ukazuje jen číslo verze (u výchozí verze validátoru s dovětkem „výchozí“), backendu se posílá číslo verze (validace balíčku) nebo název adresáře (validace XML podle profilu). Profily metadat jsou soubory `biblioProfiles/{mods,dc}/<název>_{aacr2,rda}.xml` a `techProfiles/<název>.xml`.
- Do hlavičky katalogu se zapíše zdroj (repozitář, větev a commit validátoru) a datum. Katalog musí odpovídat config dir nasazenému na backendu, typy e-publikací (`emo`, `epe`, `sep`) vyžadují validátor 3.0 a backend, který předává `--disable-verapdf --disable-epubcheck` (nasazují se společně).

## Vývoj

```bash
npm install
npm start        # dev server na http://localhost:4200, backend na localhost:8181
```

## Build

```bash
npm run build:nkp        # produkční build pro instalaci NKP
npm run build:trinera    # produkční build pro instalaci Trinera
npm run build            # bez určení konfigurace = production-nkp, bez zipu
```

Výstup je v `dist/komplexni-validator/`. Skripty `build:nkp` a `build:trinera` navíc výstup zabalí do `dist/komplexni-validator-web-frontend-nkp.zip`, resp. `dist/komplexni-validator-web-frontend-trinera.zip`.

## Testy

```bash
npm test         # unit testy přes Karma
```
