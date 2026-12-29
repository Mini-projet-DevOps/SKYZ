import { describe, it, expect } from 'vitest';
import { calculerRangs } from './rang.js';

const rangDe = (res: ReturnType<typeof calculerRangs>, id: string) =>
  res.find((r) => r.eleveId === id)?.rang;

describe('calculerRangs', () => {
  it('classe les élèves par moyenne décroissante', () => {
    const res = calculerRangs([
      { eleveId: 'a', moyenne: 12 },
      { eleveId: 'b', moyenne: 15.4 },
      { eleveId: 'c', moyenne: 9.5 },
    ]);
    expect(rangDe(res, 'b')).toBe(1);
    expect(rangDe(res, 'a')).toBe(2);
    expect(rangDe(res, 'c')).toBe(3);
  });

  it("garde l'ordre d'origine dans le résultat", () => {
    const res = calculerRangs([
      { eleveId: 'a', moyenne: 10 },
      { eleveId: 'b', moyenne: 18 },
    ]);
    expect(res.map((r) => r.eleveId)).toEqual(['a', 'b']);
  });

  it('donne le même rang aux ex æquo et saute le suivant (1, 2, 2, 4)', () => {
    const res = calculerRangs([
      { eleveId: 'a', moyenne: 16 },
      { eleveId: 'b', moyenne: 14 },
      { eleveId: 'c', moyenne: 14 },
      { eleveId: 'd', moyenne: 10 },
    ]);
    expect(rangDe(res, 'a')).toBe(1);
    expect(rangDe(res, 'b')).toBe(2);
    expect(rangDe(res, 'c')).toBe(2);
    expect(rangDe(res, 'd')).toBe(4);
  });

  it('compare les moyennes arrondies à 2 décimales (bruit flottant)', () => {
    const res = calculerRangs([
      { eleveId: 'a', moyenne: 0.1 + 0.2 }, // 0.30000000000000004
      { eleveId: 'b', moyenne: 0.3 },
    ]);
    expect(rangDe(res, 'a')).toBe(1);
    expect(rangDe(res, 'b')).toBe(1);
  });

  it('ne classe pas un élève sans moyenne mais le compte dans l\'effectif', () => {
    const res = calculerRangs([
      { eleveId: 'a', moyenne: 11 },
      { eleveId: 'b', moyenne: null },
    ]);
    expect(rangDe(res, 'a')).toBe(1);
    expect(rangDe(res, 'b')).toBeNull();
    expect(res[0].effectif).toBe(2);
  });

  it('une moyenne de 0 est classée (0 est une vraie moyenne, pas une absence)', () => {
    const res = calculerRangs([
      { eleveId: 'a', moyenne: 0 },
      { eleveId: 'b', moyenne: null },
    ]);
    expect(rangDe(res, 'a')).toBe(1);
    expect(rangDe(res, 'b')).toBeNull();
  });

  it('gère un seul élève et une classe vide', () => {
    expect(calculerRangs([{ eleveId: 'a', moyenne: 8 }])[0]).toMatchObject({ rang: 1, effectif: 1 });
    expect(calculerRangs([])).toEqual([]);
  });

  it('ignore les valeurs non finies (NaN)', () => {
    const res = calculerRangs([
      { eleveId: 'a', moyenne: Number.NaN },
      { eleveId: 'b', moyenne: 12 },
    ]);
    expect(rangDe(res, 'a')).toBeNull();
    expect(rangDe(res, 'b')).toBe(1);
  });
});
