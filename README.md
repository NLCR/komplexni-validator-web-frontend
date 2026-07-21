# Komplexní validátor – webový frontend

Webové rozhraní nad [Komplexním validátorem](https://github.com/NLCR/komplexni-validator) — nástrojem pro validaci balíčků, které jsou výsledkem digitalizace knihovních fondů podle [standardů DMF](https://standardy.ndk.cz/ndk/standardy-digitalizace/metadata).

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
