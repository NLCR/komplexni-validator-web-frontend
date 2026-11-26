#!/usr/bin/env node
// Generátor src/app/dmf-catalog.ts z konfigurace Komplexního validátoru.
//
// Použití:
//   node tools/generate-dmf-catalog.mjs <cesta k validatorConfig> [výstupní soubor]
//
// <cesta k validatorConfig> je adresář s podadresářem fDMF, buď v repozitáři komplexni-validator
// (modules/sharedModule/src/main/resources/nkp/pspValidator/shared/validatorConfig), nebo config dir
// nasazený na backendu (job-execution-service.validator.configDir). Výstup je výchozí src/app/dmf-catalog.ts.
//
// Typy dokumentů a jejich zkratky jsou v DMF_TYPE_DEFS níže. Zkratka musí odpovídat CLI parametrům
// --preferred-dmf-<zkratka>-version / --forced-dmf-<zkratka>-version (Params.java v komplexni-validator),
// protože backend z ní parametry skládá bez kontroly. Adresář fDMF s neznámou předponou generátor odmítne.
// Názvy a skupiny odpovídají desktopové aplikaci 3.0: názvy Dmf.Type.toString() (modules/sharedModule,
// Dmf.java), skupiny DocumentTypes.Group (modules/guiModule, DocumentTypes.java), výchozí verze
// DmfDetector.DEFAULT_*_VERSION (modules/sharedModule, DmfDetector.java). Při změně tam je třeba upravit i tuto tabulku.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Pořadí určuje pořadí skupin a typů ve výběru typu v UI (jako v tabulce typů v desktopové aplikaci).
const DMF_TYPE_DEFS = [
  { code: 'mon', label: 'Monografie', group: 'Tištěné dokumenty', prefix: 'monograph', defaultVersion: '2.3' },
  { code: 'per', label: 'Periodika', group: 'Tištěné dokumenty', prefix: 'periodical', defaultVersion: '2.2' },
  { code: 'fdu', label: 'Jednotky fondu', group: 'Tištěné dokumenty', prefix: 'fund_unit', defaultVersion: '0.2' },
  { code: 'emo', label: 'E-monografie', group: 'E-publikace', prefix: 'emonograph', defaultVersion: '3.1' },
  { code: 'epe', label: 'E-periodika', group: 'E-publikace', prefix: 'eperiodical', defaultVersion: '2.6' },
  { code: 'sep', label: 'Skládaná e-periodika', group: 'E-publikace', prefix: 'composed_perio', defaultVersion: '1.3' },
  { code: 'adg', label: 'Zvukové dokumenty (gramodesky)', group: 'Zvuk', prefix: 'audio_gram', defaultVersion: '1.0' },
  { code: 'adf', label: 'Zvukové dokumenty (fonoválečky)', group: 'Zvuk', prefix: 'audio_fono', defaultVersion: '1.0' },
  { code: 'adi', label: 'Zvukové dokumenty (zvukové disky)', group: 'Zvuk', prefix: 'audio_disc', defaultVersion: '1.0' },
  { code: 'adn', label: 'Zvukové dokumenty (bez nosiče)', group: 'Zvuk', prefix: 'audio_no_carrier', defaultVersion: '1.0' },
  { code: 'dad', label: 'Datové disky', group: 'Ostatní', prefix: 'data_disc', defaultVersion: '0.1' },
];

const BIBLIO_SUFFIXES = ['aacr2', 'rda'];
const BIBLIO_FORMATS = ['mods', 'dc'];

function fail(message) {
  console.error('Chyba: ' + message);
  process.exit(1);
}

function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? -1) - (pb[i] ?? -1);
    if (d !== 0) { return d; }
  }
  return 0;
}

function xmlNames(dir) {
  if (!existsSync(dir)) { return []; }
  return readdirSync(dir).filter(f => f.endsWith('.xml')).map(f => f.slice(0, -'.xml'.length)).sort();
}

// Názvy bibliografických profilů bez přípony _aacr2/_rda. Katalog předpokládá, že každý název existuje
// v obou formátech (mods, dc) i v obou variantách (aacr2, rda), jinak by UI nabízelo neexistující profil.
function biblioNames(fdmfDir, fdmf) {
  const perFormat = BIBLIO_FORMATS.map(format => {
    const files = xmlNames(join(fdmfDir, 'biblioProfiles', format));
    const names = new Set();
    for (const file of files) {
      const m = file.match(/^(.+)_(aacr2|rda)$/);
      if (!m) { fail(`${fdmf}: profil biblioProfiles/${format}/${file}.xml nemá příponu _aacr2 ani _rda`); }
      names.add(m[1]);
    }
    for (const name of names) {
      for (const suffix of BIBLIO_SUFFIXES) {
        if (!files.includes(`${name}_${suffix}`)) {
          fail(`${fdmf}: chybí biblioProfiles/${format}/${name}_${suffix}.xml`);
        }
      }
    }
    return [...names].sort();
  });
  if (JSON.stringify(perFormat[0]) !== JSON.stringify(perFormat[1])) {
    fail(`${fdmf}: bibliografické profily mods a dc se liší (${perFormat[0]} vs. ${perFormat[1]})`);
  }
  return perFormat[0];
}

function gitDescription(dir) {
  try {
    const git = args => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const top = git(['rev-parse', '--show-toplevel']);
    const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
    const commit = git(['rev-parse', '--short', 'HEAD']);
    const dirty = git(['status', '--porcelain', '--', '.']) ? ', s necommitovanými změnami' : '';
    return { repo: top.split(/[\\/]/).pop(), path: relative(top, dir) || '.', ref: `větev ${branch}, commit ${commit}${dirty}` };
  } catch {
    return null;
  }
}

function today() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function jsonList(items) {
  return '[' + items.map(i => JSON.stringify(i)).join(', ') + ']';
}

const [configArg, outArg] = process.argv.slice(2);
if (!configArg) {
  fail('chybí cesta k validatorConfig.\nPoužití: node tools/generate-dmf-catalog.mjs <cesta k validatorConfig> [výstupní soubor]');
}
const configDir = resolve(configArg);
const fdmfRoot = join(configDir, 'fDMF');
if (!existsSync(fdmfRoot) || !statSync(fdmfRoot).isDirectory()) {
  fail(`adresář ${fdmfRoot} neexistuje`);
}
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = resolve(outArg ?? join(repoRoot, 'src/app/dmf-catalog.ts'));

const versionsByCode = new Map(DMF_TYPE_DEFS.map(t => [t.code, []]));
const profiles = {};
const fdmfDirs = readdirSync(fdmfRoot).filter(d => statSync(join(fdmfRoot, d)).isDirectory()).sort();
for (const fdmf of fdmfDirs) {
  const m = fdmf.match(/^(.+)_(\d+(?:\.\d+)*)$/);
  if (!m) { fail(`název adresáře fDMF/${fdmf} neodpovídá vzoru <typ>_<verze>`); }
  const type = DMF_TYPE_DEFS.find(t => t.prefix === m[1]);
  if (!type) { fail(`neznámý typ dokumentu fDMF/${fdmf}, doplň ho do DMF_TYPE_DEFS v ${relative(repoRoot, fileURLToPath(import.meta.url))}`); }
  versionsByCode.get(type.code).push(m[2]);
  const fdmfDir = join(fdmfRoot, fdmf);
  profiles[fdmf] = { biblio: biblioNames(fdmfDir, fdmf), tech: xmlNames(join(fdmfDir, 'techProfiles')) };
}

for (const t of DMF_TYPE_DEFS) {
  const versions = versionsByCode.get(t.code);
  if (versions.length > 0 && !versions.includes(t.defaultVersion)) {
    fail(`výchozí verze ${t.defaultVersion} typu ${t.code} (${t.prefix}) není mezi verzemi fDMF: ${versions.join(', ')}`);
  }
}

const git = gitDescription(configDir);
const source = git ? `${git.repo}/${git.path} (${git.ref})` : configDir;
const types = DMF_TYPE_DEFS.filter(t => versionsByCode.get(t.code).length > 0);
const missing = DMF_TYPE_DEFS.filter(t => versionsByCode.get(t.code).length === 0).map(t => t.code);
if (missing.length) { console.warn(`Upozornění: bez verzí v ${fdmfRoot}, do katalogu nezařazeno: ${missing.join(', ')}`); }

const lines = [];
lines.push('// Katalog typů dokumentů, verzí fDMF a názvů profilů Komplexního validátoru.');
lines.push('// NEUPRAVOVAT RUČNĚ, vygenerováno nástrojem tools/generate-dmf-catalog.mjs (viz README).');
lines.push(`// Zdroj: ${source}`);
lines.push(`// Vygenerováno: ${today()}`);
lines.push(`// Zkratky typů (${types.map(t => t.code).join(', ')}) jsou i zkratky v CLI parametrech --preferred/forced-dmf-<typ>-version.`);
lines.push('// Katalog musí odpovídat config dir nasazenému na backendu (job-execution-service a upload-service).');
lines.push('');
lines.push('// code: zkratka typu (CLI parametry); label: český název jako v desktopové aplikaci 3.0; group: skupina ve výběru;');
lines.push('// defaultVersion: výchozí verze validátoru (názvem adresáře fDMF), použije se, když balíček verzi neuvádí;');
lines.push('// versions: názvy adresářů fDMF od nejnovější verze (hodnota, která se posílá backendu, je jen číslo verze).');
lines.push('export interface DmfType { code: string; label: string; group: string; defaultVersion: string; versions: string[]; }');
lines.push('');
lines.push('export const DMF_TYPES: DmfType[] = [');
for (const t of types) {
  const versions = versionsByCode.get(t.code).sort((a, b) => compareVersions(b, a)).map(v => `${t.prefix}_${v}`);
  lines.push(`  { code: '${t.code}', label: '${t.label}', group: '${t.group}', defaultVersion: '${t.prefix}_${t.defaultVersion}', versions: ${jsonList(versions)} },`);
}
lines.push('];');
lines.push('');
lines.push('export interface DmfTypeGroup { label: string; types: DmfType[]; }');
lines.push('');
lines.push('// Typy po skupinách v pořadí katalogu (pro mat-optgroup).');
lines.push('export function dmfTypeGroups(): DmfTypeGroup[] {');
lines.push('  const groups: DmfTypeGroup[] = [];');
lines.push('  for (const type of DMF_TYPES) {');
lines.push('    let group = groups.find(g => g.label === type.group);');
lines.push('    if (!group) { group = { label: type.group, types: [] }; groups.push(group); }');
lines.push('    group.types.push(type);');
lines.push('  }');
lines.push('  return groups;');
lines.push('}');
lines.push('');
lines.push('// Český název typu podle zkratky; neznámou zkratku vrátí beze změny, prázdnou jako prázdný řetězec.');
lines.push('export function dmfTypeLabel(typeCode: string | undefined): string {');
lines.push('  return DMF_TYPES.find(t => t.code === typeCode)?.label ?? typeCode ?? \'\';');
lines.push('}');
lines.push('');
lines.push('export function dmfVersionsOf(typeCode: string | undefined): string[] {');
lines.push('  return DMF_TYPES.find(t => t.code === typeCode)?.versions ?? [];');
lines.push('}');
lines.push('');
lines.push('// Číslo verze z názvu adresáře fDMF pro CLI parametr --preferred/forced-dmf-<typ>-version,');
lines.push('// např. monograph_2.3 -> 2.3, composed_perio_1.3 -> 1.3, audio_no_carrier_1.0 -> 1.0.');
lines.push('export function dmfVersionNumber(fdmf: string): string {');
lines.push("  return fdmf.substring(fdmf.lastIndexOf('_') + 1);");
lines.push('}');
lines.push('');
lines.push('// Verze k zobrazení: jen číslo (2.3), u výchozí verze validátoru s dovětkem. Odesílá se dál název adresáře fDMF');
lines.push('// (XML) nebo jeho číslo verze (dmfVersionNumber), ne tento popisek.');
lines.push('export function dmfVersionLabel(typeCode: string | undefined, fdmf: string, markDefault = true): string {');
lines.push('  const isDefault = markDefault && DMF_TYPES.find(t => t.code === typeCode)?.defaultVersion === fdmf;');
lines.push("  return dmfVersionNumber(fdmf) + (isDefault ? ' (výchozí)' : '');");
lines.push('}');
lines.push('');
lines.push('// Názvy profilů (bez přípony _aacr2/_rda u bibliografických) pro akci VALIDATE_METADATA_BY_PROFILE.');
lines.push('// Profil se skládá jako <verze>:biblio:<mods|dc>:<název>_<aacr2|rda> nebo <verze>:tech:<název>.');
lines.push('export const DMF_PROFILES: { [version: string]: { biblio: string[]; tech: string[] } } = {');
for (const fdmf of Object.keys(profiles).sort()) {
  lines.push(`  '${fdmf}': { biblio: ${jsonList(profiles[fdmf].biblio)}, tech: ${jsonList(profiles[fdmf].tech)} },`);
}
lines.push('};');
lines.push('');
lines.push('export function dmfProfileIdsOf(version: string | undefined): string[] {');
lines.push('  const p = version ? DMF_PROFILES[version] : undefined;');
lines.push('  if (!p) { return []; }');
lines.push('  const biblio: string[] = [];');
lines.push("  p.biblio.forEach(name => ['biblio:mods', 'biblio:dc'].forEach(prefix => ['rda', 'aacr2'].forEach(suffix => biblio.push(`${prefix}:${name}_${suffix}`))));");
lines.push("  return [...biblio, ...p.tech.map(name => 'tech:' + name)].sort();");
lines.push('}');
lines.push('');

writeFileSync(outFile, lines.join('\n'));
console.log(`Zapsáno ${relative(process.cwd(), outFile)}: ${types.length} typů, ${fdmfDirs.length} verzí fDMF, zdroj ${source}`);
