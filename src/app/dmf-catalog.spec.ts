import { dmfTypeGroups, dmfTypeLabel, dmfVersionLabel, dmfVersionNumber, dmfVersionsOf } from './dmf-catalog';

describe('dmf-catalog', () => {
  it('groups the types as in the desktop application 3.0', () => {
    const groups = dmfTypeGroups();
    expect(groups.map(g => g.label)).toEqual(['Tištěné dokumenty', 'E-publikace', 'Zvuk', 'Ostatní']);
    expect(groups[0].types.map(t => t.code)).toEqual(['mon', 'per', 'fdu']);
    expect(groups[1].types.map(t => t.code)).toEqual(['emo', 'epe', 'sep']);
    expect(groups[2].types.map(t => t.code)).toEqual(['adg', 'adf', 'adi', 'adn']);
    expect(groups[3].types.map(t => t.code)).toEqual(['dad']);
  });

  it('names types as the desktop application does, unknown code is kept as it is', () => {
    expect(dmfTypeLabel('adg')).toBe('Zvukové dokumenty (gramodesky)');
    expect(dmfTypeLabel('sep')).toBe('Skládaná e-periodika');
    expect(dmfTypeLabel('dad')).toBe('Datové disky');
    expect(dmfTypeLabel('xyz')).toBe('xyz');
    expect(dmfTypeLabel(undefined)).toBe('');
  });

  it('lists versions from the newest', () => {
    expect(dmfVersionsOf('adg')).toEqual(['audio_gram_1.0', 'audio_gram_0.5', 'audio_gram_0.4', 'audio_gram_0.3']);
    // 1.3.2 je novější než 1.3.1 a 1.3, 1.4 novější než 1.3.2
    expect(dmfVersionsOf('mon').slice(4, 8)).toEqual(['monograph_1.4', 'monograph_1.3.2', 'monograph_1.3.1', 'monograph_1.3']);
  });

  it('shows plain version numbers and marks the default one', () => {
    expect(dmfVersionLabel('adg', 'audio_gram_0.5')).toBe('0.5');
    expect(dmfVersionLabel('adg', 'audio_gram_1.0')).toBe('1.0 (výchozí)');
    expect(dmfVersionLabel('adg', 'audio_gram_1.0', false)).toBe('1.0');
    expect(dmfVersionLabel('fdu', 'fund_unit_0.2')).toBe('0.2 (výchozí)');
    expect(dmfVersionLabel('fdu', 'fund_unit_0.1')).toBe('0.1');
  });

  it('sends the version number to the backend (multi-word prefixes included)', () => {
    expect(dmfVersionNumber('audio_gram_0.5')).toBe('0.5');
    expect(dmfVersionNumber('audio_no_carrier_1.0')).toBe('1.0');
    expect(dmfVersionNumber('monograph_1.3.2')).toBe('1.3.2');
  });
});
