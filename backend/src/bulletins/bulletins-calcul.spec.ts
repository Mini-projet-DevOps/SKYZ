import { describe, it, expect } from 'vitest';
import { composerBulletin, extraireEnseignementsEleve, type EnseignementClasse } from './bulletins-calcul.js';

const note = (eleveId: number, valeur: number | null, appreciation: string | null = null, estAbsent = false) => ({
  eleveId, valeur, estAbsent, appreciation,
});

// classe de 3 élèves, une seule matière (coef 2) et deux évaluations
const classe: EnseignementClasse[] = [
  {
    matiere: 'Mathématiques',
    coefficient: 2,
    evaluations: [
      { date: new Date(2026, 8, 10), coefficient: 1, notes: [note(1, 10, 'Passable'), note(2, 18, 'Brillant'), note(3, 14, 'Correct')] },
      { date: new Date(2026, 8, 25), coefficient: 1, notes: [note(1, 12), note(2, 16), note(3, null, null, true)] },
    ],
  },
];

describe('extraireEnseignementsEleve', () => {
  it("ne garde que les notes de l'élève demandé", () => {
    const [ens] = extraireEnseignementsEleve(classe, 2);
    expect(ens.evaluations.map((e) => e.note?.valeur)).toEqual([18, 16]);
  });

  it("met note à null quand l'élève n'a pas de note pour une évaluation", () => {
    const [ens] = extraireEnseignementsEleve(classe, 99);
    expect(ens.evaluations.every((e) => e.note === null)).toBe(true);
  });
});

describe('composerBulletin', () => {
  const base = {
    classe: 'Terminale S', trimestreNom: 'Trimestre 1 - 2026/2027', elevesIds: [1, 2, 3],
    enseignements: classe, mention: null, appreciationConseil: null,
  };

  it('calcule le rang et l\'effectif dans la classe', () => {
    // moyennes : élève 1 = 11, élève 2 = 17, élève 3 = 14 (l'absence est ignorée)
    expect(composerBulletin({ ...base, eleve: { id: 2, prenom: 'Léa', nom: 'Martin' } })).toMatchObject({ moyenneGenerale: 17, rang: 1, effectif: 3 });
    expect(composerBulletin({ ...base, eleve: { id: 3, prenom: 'Sam', nom: 'Roux' } })).toMatchObject({ moyenneGenerale: 14, rang: 2, effectif: 3 });
    expect(composerBulletin({ ...base, eleve: { id: 1, prenom: 'Ali', nom: 'Benali' } })).toMatchObject({ moyenneGenerale: 11, rang: 3, effectif: 3 });
  });

  it("n'expose jamais l'appréciation d'un autre élève", () => {
    const bulletin = composerBulletin({ ...base, eleve: { id: 1, prenom: 'Ali', nom: 'Benali' } });
    const json = JSON.stringify(bulletin);
    expect(json).not.toContain('Brillant');
    expect(json).not.toContain('Correct');
    expect(bulletin.matieres[0].appreciation).toBe('Passable');
  });

  it('ne classe pas un élève sans aucune note mais le compte dans l\'effectif', () => {
    const bulletin = composerBulletin({ ...base, elevesIds: [1, 2, 3, 4], eleve: { id: 4, prenom: 'Nina', nom: 'Faure' } });
    expect(bulletin).toMatchObject({ moyenneGenerale: null, rang: null, effectif: 4 });
  });

  it('reprend la mention et l\'appréciation du conseil déjà enregistrées', () => {
    const bulletin = composerBulletin({
      ...base, eleve: { id: 2, prenom: 'Léa', nom: 'Martin' },
      mention: "Tableau d'honneur", appreciationConseil: 'Félicitations',
    });
    expect(bulletin).toMatchObject({ mention: "Tableau d'honneur", appreciationConseil: 'Félicitations', eleveNom: 'Léa Martin', classe: 'Terminale S' });
  });
});
