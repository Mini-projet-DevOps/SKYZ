import { describe, it, expect } from 'vitest';
import {
  calculerMoyenneGenerale,
  calculerMoyenneMatiere,
  calculerResume,
  construireBulletinData,
  decouperTrimestre,
  type EvaluationBrute,
  type EnseignementBrut,
} from './construire-bulletin.js';

const jour = (n: number) => new Date(2026, 8, n);
const note = (valeur: number, coefficient = 1, date = jour(1), appreciation: string | null = null): EvaluationBrute => ({
  date, coefficient, note: { valeur, estAbsent: false, appreciation },
});
const absent = (coefficient = 1, date = jour(1)): EvaluationBrute => ({
  date, coefficient, note: { valeur: null, estAbsent: true, appreciation: null },
});
const nonSaisie = (coefficient = 1, date = jour(1)): EvaluationBrute => ({ date, coefficient, note: null });

describe('calculerMoyenneMatiere', () => {
  it('fait la moyenne pondérée par le coefficient des évaluations', () => {
    // (10*1 + 16*2) / 3 = 14
    expect(calculerMoyenneMatiere([note(10, 1), note(16, 2)])).toBeCloseTo(14, 10);
  });

  it("ignore l'absence : elle ne compte pas comme un zéro", () => {
    expect(calculerMoyenneMatiere([note(14.5), absent()])).toBe(14.5);
  });

  it('compte un vrai 0 comme une note', () => {
    expect(calculerMoyenneMatiere([note(0), note(20)])).toBe(10);
  });

  it('renvoie null sans aucune note exploitable (aucune note, toutes absentes, non saisies)', () => {
    expect(calculerMoyenneMatiere([])).toBeNull();
    expect(calculerMoyenneMatiere([absent(), absent()])).toBeNull();
    expect(calculerMoyenneMatiere([nonSaisie()])).toBeNull();
  });

  it('ignore une évaluation de coefficient 0 (pas de division par zéro)', () => {
    expect(calculerMoyenneMatiere([note(12, 0)])).toBeNull();
    expect(calculerMoyenneMatiere([note(12, 0), note(10, 1)])).toBe(10);
  });

  it("traite une valeur absente sans le drapeau estAbsent comme une absence", () => {
    expect(calculerMoyenneMatiere([{ date: jour(1), coefficient: 1, note: { valeur: null, estAbsent: false, appreciation: null } }])).toBeNull();
  });
});

describe('calculerMoyenneGenerale', () => {
  it('pondère par le coefficient de chaque matière', () => {
    // (16*4 + 10*1) / 5 = 14.8
    expect(calculerMoyenneGenerale([{ coefficient: 4, moyenne: 16 }, { coefficient: 1, moyenne: 10 }])).toBe(14.8);
  });

  it('ignore les matières sans moyenne', () => {
    expect(calculerMoyenneGenerale([{ coefficient: 4, moyenne: 12 }, { coefficient: 3, moyenne: null }])).toBe(12);
  });

  it('renvoie null si aucune matière n\'a de moyenne ou si tous les coefficients sont nuls', () => {
    expect(calculerMoyenneGenerale([])).toBeNull();
    expect(calculerMoyenneGenerale([{ coefficient: 2, moyenne: null }])).toBeNull();
    expect(calculerMoyenneGenerale([{ coefficient: 0, moyenne: 15 }])).toBeNull();
  });

  it('arrondit à 2 décimales', () => {
    expect(calculerMoyenneGenerale([{ coefficient: 1, moyenne: 10 }, { coefficient: 2, moyenne: 11 }])).toBe(10.67);
  });
});

describe('decouperTrimestre', () => {
  it("sépare le trimestre et l'année scolaire", () => {
    expect(decouperTrimestre('Trimestre 1 - 2026/2027')).toEqual({ trimestre: 'Trimestre 1', anneeScolaire: '2026/2027' });
  });
  it("garde le nom entier s'il n'y a pas d'année", () => {
    expect(decouperTrimestre('Trimestre 2')).toEqual({ trimestre: 'Trimestre 2', anneeScolaire: '' });
  });
});

describe('calculerResume', () => {
  const enseignements: EnseignementBrut[] = [
    { matiere: 'Mathématiques', coefficient: 4, evaluations: [note(16, 1, jour(5), 'Très bon'), note(16.5, 1, jour(20), 'Élève moteur')] },
    { matiere: 'Physique', coefficient: 3, evaluations: [note(14.5, 1, jour(6)), absent(1, jour(21))] },
    { matiere: 'Informatique', coefficient: 2, evaluations: [nonSaisie()] },
  ];

  it('construit une ligne par matière avec notes, moyenne arrondie et appréciation', () => {
    const { matieres } = calculerResume(enseignements);
    expect(matieres[0]).toEqual({
      nom: 'Mathématiques', coefficient: 4,
      notes: [{ valeur: 16, absent: false }, { valeur: 16.5, absent: false }],
      moyenne: 16.25, appreciation: 'Élève moteur', // la plus récente
    });
  });

  it('affiche l\'absence sans note, dans l\'ordre chronologique', () => {
    const { matieres } = calculerResume(enseignements);
    expect(matieres[1].notes).toEqual([{ valeur: 14.5, absent: false }, { valeur: null, absent: true }]);
    expect(matieres[1].moyenne).toBe(14.5);
  });

  it("laisse vide une matière sans note : pas de moyenne, pas d'évaluation affichée", () => {
    const { matieres } = calculerResume(enseignements);
    expect(matieres[2]).toMatchObject({ notes: [], moyenne: null, appreciation: '' });
  });

  it('calcule la moyenne générale sans compter la matière vide', () => {
    // (16.25*4 + 14.5*3) / 7 = 15.5
    expect(calculerResume(enseignements).moyenneGenerale).toBe(15.5);
  });

  it("trie les évaluations par date même si elles arrivent en désordre", () => {
    const { matieres } = calculerResume([{ matiere: 'Français', coefficient: 2, evaluations: [note(8, 1, jour(20)), note(12, 1, jour(2))] }]);
    expect(matieres[0].notes.map((n) => n.valeur)).toEqual([12, 8]);
  });
});

describe('construireBulletinData', () => {
  it('assemble le bulletin complet', () => {
    const data = construireBulletinData({
      eleveNom: 'Yanis Benali', classe: 'Terminale S', trimestreNom: 'Trimestre 1 - 2026/2027',
      enseignements: [{ matiere: 'Français', coefficient: 2, evaluations: [note(13.5)] }],
      rang: 3, effectif: 28, mention: "Tableau d'honneur", appreciationConseil: null,
    });
    expect(data).toMatchObject({
      eleveNom: 'Yanis Benali', classe: 'Terminale S', trimestre: 'Trimestre 1', anneeScolaire: '2026/2027',
      moyenneGenerale: 13.5, rang: 3, effectif: 28, mention: "Tableau d'honneur", appreciationConseil: null,
    });
    expect(data.matieres).toHaveLength(1);
  });
});
