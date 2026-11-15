// Katalog typů dokumentů, verzí fDMF a názvů profilů Komplexního validátoru.
// NEUPRAVOVAT RUČNĚ, vygenerováno nástrojem tools/generate-dmf-catalog.mjs (viz README).
// Zdroj: komplexni-validator/modules/sharedModule/src/main/resources/nkp/pspValidator/shared/validatorConfig (větev spojeni-3-0, commit 935d852a)
// Vygenerováno: 2026-11-15
// Zkratky typů (mon, per, emo, epe, sep, dad, fdu, adg, adf, adi, adn) jsou i zkratky v CLI parametrech --preferred/forced-dmf-<typ>-version.
// Katalog musí odpovídat config dir nasazenému na backendu (job-execution-service a upload-service).

export interface DmfType { code: string; label: string; versions: string[]; }

export const DMF_TYPES: DmfType[] = [
  { code: 'mon', label: 'Monografie', versions: ["monograph_1.0", "monograph_1.2", "monograph_1.3", "monograph_1.3.1", "monograph_1.3.2", "monograph_1.4", "monograph_2.0", "monograph_2.1", "monograph_2.2", "monograph_2.3"] },
  { code: 'per', label: 'Periodikum', versions: ["periodical_1.4", "periodical_1.6", "periodical_1.7", "periodical_1.7.1", "periodical_1.8", "periodical_1.9", "periodical_2.0", "periodical_2.1", "periodical_2.2"] },
  { code: 'emo', label: 'E-monografie', versions: ["emonograph_2.3", "emonograph_2.4", "emonograph_3.0", "emonograph_3.1"] },
  { code: 'epe', label: 'E-periodikum', versions: ["eperiodical_2.3", "eperiodical_2.4", "eperiodical_2.5", "eperiodical_2.6"] },
  { code: 'sep', label: 'Skládané e-periodikum', versions: ["composed_perio_1.3"] },
  { code: 'dad', label: 'Datový disk', versions: ["data_disc_0.1"] },
  { code: 'fdu', label: 'Jednotky fondu', versions: ["fund_unit_0.1", "fund_unit_0.2"] },
  { code: 'adg', label: 'Zvuk (gramodeska)', versions: ["audio_gram_0.3", "audio_gram_0.4", "audio_gram_0.5", "audio_gram_1.0"] },
  { code: 'adf', label: 'Zvuk (fonováleček)', versions: ["audio_fono_0.3", "audio_fono_1.0"] },
  { code: 'adi', label: 'Zvuk (zvukový disk)', versions: ["audio_disc_1.0"] },
  { code: 'adn', label: 'Zvuk (bez nosiče)', versions: ["audio_no_carrier_1.0"] },
];

export function dmfVersionsOf(typeCode: string | undefined): string[] {
  return DMF_TYPES.find(t => t.code === typeCode)?.versions ?? [];
}

// Číslo verze z názvu adresáře fDMF pro CLI parametr --preferred/forced-dmf-<typ>-version,
// např. monograph_2.3 -> 2.3, composed_perio_1.3 -> 1.3, audio_no_carrier_1.0 -> 1.0.
export function dmfVersionNumber(fdmf: string): string {
  return fdmf.substring(fdmf.lastIndexOf('_') + 1);
}

// Názvy profilů (bez přípony _aacr2/_rda u bibliografických) pro akci VALIDATE_METADATA_BY_PROFILE.
// Profil se skládá jako <verze>:biblio:<mods|dc>:<název>_<aacr2|rda> nebo <verze>:tech:<název>.
export const DMF_PROFILES: { [version: string]: { biblio: string[]; tech: string[] } } = {
  'audio_disc_1.0': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'audio_fono_0.3': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'audio_fono_1.0': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'audio_gram_0.3': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'audio_gram_0.4': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'audio_gram_0.5': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'audio_gram_1.0': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'audio_no_carrier_1.0': { biblio: ["soundcollection", "soundpart", "soundrecording", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'composed_perio_1.3': { biblio: ["article_digitized", "article_eborn", "issue", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_oc", "premis_object_od"] },
  'data_disc_0.1': { biblio: ["datacollection", "disc", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'emonograph_2.3': { biblio: ["chapter", "supplement", "title", "volume_multivolume", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'emonograph_2.4': { biblio: ["chapter", "supplement", "title", "volume_multivolume", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'emonograph_3.0': { biblio: ["chapter", "supplement", "title", "volume_multivolume", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'emonograph_3.1': { biblio: ["chapter", "supplement", "title", "volume_multivolume", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'eperiodical_2.3': { biblio: ["article", "issue", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'eperiodical_2.4': { biblio: ["article", "issue", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'eperiodical_2.5': { biblio: ["article", "issue", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'eperiodical_2.6': { biblio: ["article", "issue", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'fund_unit_0.1': { biblio: ["directory", "page", "unit", "unitcollection"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'fund_unit_0.2': { biblio: ["directory", "page", "unit", "unitcollection"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_1.0': { biblio: ["internalpart_chapter", "internalpart_picture", "supplement", "volume"], tech: ["mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_1.2': { biblio: ["internalpart_chapter", "internalpart_picture", "supplement", "title", "volume_cartographic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_1.3': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_cartographic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_1.3.1': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_cartographic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_1.3.2': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_cartographic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_1.4': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_cartographic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_2.0': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_cartographic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_2.1': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_cartographic", "volume_graphic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_2.2': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_cartographic", "volume_graphic", "volume_multivolume", "volume_sheetmusic", "volume_singlevolume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'monograph_2.3': { biblio: ["internalpart_chapter", "internalpart_picture", "page", "supplement", "title", "volume_multivolume", "volume_multivolume_cartographic", "volume_multivolume_graphic", "volume_multivolume_sheetmusic", "volume_singlevolume", "volume_singlevolume_cartographic", "volume_singlevolume_graphic", "volume_singlevolume_sheetmusic"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_1.4': { biblio: ["internalpart_article", "internalpart_picture", "issue", "supplement", "title", "volume"], tech: ["mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_1.6': { biblio: ["internalpart_article", "internalpart_picture", "issue", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_1.7': { biblio: ["internalpart_article", "internalpart_picture", "issue", "page", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_1.7.1': { biblio: ["internalpart_article", "internalpart_picture", "issue", "page", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_1.8': { biblio: ["internalpart_article", "internalpart_picture", "issue", "page", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_1.9': { biblio: ["internalpart_article", "internalpart_picture", "issue", "page", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_2.0': { biblio: ["internalpart_article", "internalpart_picture", "issue", "page", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_2.1': { biblio: ["internalpart_article", "internalpart_picture", "issue", "page", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'periodical_2.2': { biblio: ["internalpart_article", "internalpart_picture", "issue", "page", "supplement", "title", "volume"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
};

export function dmfProfileIdsOf(version: string | undefined): string[] {
  const p = version ? DMF_PROFILES[version] : undefined;
  if (!p) { return []; }
  const biblio: string[] = [];
  p.biblio.forEach(name => ['biblio:mods', 'biblio:dc'].forEach(prefix => ['rda', 'aacr2'].forEach(suffix => biblio.push(`${prefix}:${name}_${suffix}`))));
  return [...biblio, ...p.tech.map(name => 'tech:' + name)].sort();
}
