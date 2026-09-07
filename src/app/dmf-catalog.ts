// Katalog typů dokumentů, verzí fDMF a názvů profilů Komplexního validátoru.
// Odpovídá adresáři validatorConfig/fDMF v repozitáři komplexni-validator (branch fund-unit, 2026-09).
// Zkratky typů (mon, per, adg, adf, adi, adn, dad, fdu) jsou i zkratky v CLI parametrech --preferred/forced-dmf-<typ>-version.
// Při přidání nové verze fDMF do validátoru doplnit i sem (a nasadit nový CLI jar + config dir na backend).

export interface DmfType { code: string; label: string; versions: string[]; }

export const DMF_TYPES: DmfType[] = [
  { code: 'mon', label: 'Monografie', versions: ["monograph_1.0", "monograph_1.2", "monograph_1.3", "monograph_1.3.1", "monograph_1.3.2", "monograph_1.4", "monograph_2.0", "monograph_2.1", "monograph_2.2", "monograph_2.3"] },
  { code: 'per', label: 'Periodikum', versions: ["periodical_1.4", "periodical_1.6", "periodical_1.7", "periodical_1.7.1", "periodical_1.8", "periodical_1.9", "periodical_2.0", "periodical_2.1", "periodical_2.2"] },
  { code: 'dad', label: 'Datový disk', versions: ["data_disc_0.1"] },
  { code: 'fdu', label: 'Jednotky fondu', versions: ["fund_unit_0.1"] },
  { code: 'adg', label: 'Zvuk (gramodeska)', versions: ["audio_gram_0.3", "audio_gram_0.4", "audio_gram_0.5", "audio_gram_1.0"] },
  { code: 'adf', label: 'Zvuk (fonováleček)', versions: ["audio_fono_0.3", "audio_fono_1.0"] },
  { code: 'adi', label: 'Zvuk (zvukový disk)', versions: ["audio_disc_1.0"] },
  { code: 'adn', label: 'Zvuk (bez nosiče)', versions: ["audio_no_carrier_1.0"] },
];

export function dmfVersionsOf(typeCode: string | undefined): string[] {
  return DMF_TYPES.find(t => t.code === typeCode)?.versions ?? [];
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
  'data_disc_0.1': { biblio: ["datacollection", "disc", "supplement"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
  'fund_unit_0.1': { biblio: ["directory", "page", "unit", "unitcollection"], tech: ["copyrightmd", "mix_mc", "mix_ps", "premis_agent", "premis_event", "premis_object_alto", "premis_object_mc", "premis_object_ps"] },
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
