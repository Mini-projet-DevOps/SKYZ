import type { BulletinData, MatiereBulletin, NoteBulletin } from './bulletin-types.js';

/**
 * Données brutes d'un élève pour un trimestre, telles que Prisma les renvoie
 * (voir la requête dans bulletins.service.ts). Ces types sont volontairement
 * indépendants de Prisma : la logique de calcul se teste sans base de données.
 */
export interface NoteBrute {
  valeur: number | null;
  estAbsent: boolean;
  appreciation: string | null;
}

export interface EvaluationBrute {
  date: Date;
  coefficient: number;
  /** note de CET élève pour cette évaluation, null si elle n'est pas encore saisie */
  note: NoteBrute | null;
}

export interface EnseignementBrut {
  matiere: string;
  coefficient: number;
  evaluations: EvaluationBrute[];
}

const arrondir = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

/** Une note compte dans la moyenne si l'élève était présent et a une valeur (0 compte). */
const noteCompte = (n: NoteBrute | null): n is NoteBrute & { valeur: number } =>
  n !== null && !n.estAbsent && n.valeur !== null && Number.isFinite(n.valeur);

/**
 * Moyenne pondérée d'une matière (coefficient de chaque évaluation).
 * Les absences sont ignorées ; un 0 est une vraie note.
 * Renvoie null s'il n'y a aucune note exploitable. Valeur non arrondie.
 */
export function calculerMoyenneMatiere(evaluations: EvaluationBrute[]): number | null {
  let somme = 0;
  let poids = 0;
  for (const e of evaluations) {
    if (noteCompte(e.note) && e.coefficient > 0) {
      somme += e.note.valeur * e.coefficient;
      poids += e.coefficient;
    }
  }
  return poids > 0 ? somme / poids : null;
}

/**
 * Moyenne générale pondérée par le coefficient de chaque matière.
 * Les matières sans moyenne sont ignorées. Renvoie null si aucune matière n'a de moyenne.
 */
export function calculerMoyenneGenerale(
  matieres: { coefficient: number; moyenne: number | null }[],
): number | null {
  let somme = 0;
  let poids = 0;
  for (const m of matieres) {
    if (m.moyenne !== null && m.coefficient > 0) {
      somme += m.moyenne * m.coefficient;
      poids += m.coefficient;
    }
  }
  return poids > 0 ? arrondir(somme / poids) : null;
}

/** "Trimestre 1 - 2026/2027" -> { trimestre: "Trimestre 1", anneeScolaire: "2026/2027" } */
export function decouperTrimestre(nom: string): { trimestre: string; anneeScolaire: string } {
  const i = nom.lastIndexOf(' - ');
  if (i === -1) return { trimestre: nom.trim(), anneeScolaire: '' };
  return { trimestre: nom.slice(0, i).trim(), anneeScolaire: nom.slice(i + 3).trim() };
}

/** Lignes du bulletin (une par matière) et moyenne générale de l'élève. */
export function calculerResume(enseignements: EnseignementBrut[]): {
  matieres: MatiereBulletin[];
  moyenneGenerale: number | null;
} {
  const brutes = enseignements.map((ens) => {
    const evaluations = [...ens.evaluations].sort((a, b) => a.date.getTime() - b.date.getTime());
    const moyenne = calculerMoyenneMatiere(evaluations);

    const notes: NoteBulletin[] = evaluations
      .filter((e) => e.note !== null)
      .map((e) => {
        const note = e.note as NoteBrute;
        const absent = note.estAbsent || note.valeur === null;
        return { valeur: absent ? null : note.valeur, absent };
      });

    // appréciation affichée : celle de la dernière note commentée
    const appreciation =
      [...evaluations]
        .reverse()
        .map((e) => e.note?.appreciation?.trim() ?? '')
        .find((a) => a !== '') ?? '';

    return { ens, moyenne, notes, appreciation };
  });

  const matieres: MatiereBulletin[] = brutes.map(({ ens, moyenne, notes, appreciation }) => ({
    nom: ens.matiere,
    coefficient: ens.coefficient,
    notes,
    moyenne: moyenne === null ? null : arrondir(moyenne),
    appreciation,
  }));

  // moyenne générale calculée sur les moyennes non arrondies
  const moyenneGenerale = calculerMoyenneGenerale(
    brutes.map(({ ens, moyenne }) => ({ coefficient: ens.coefficient, moyenne })),
  );

  return { matieres, moyenneGenerale };
}

export interface ParamsBulletin {
  eleveNom: string;
  classe: string;
  /** ex. "Trimestre 1 - 2026/2027" */
  trimestreNom: string;
  enseignements: EnseignementBrut[];
  rang: number | null;
  effectif: number;
  mention: string | null;
  appreciationConseil: string | null;
}

/** Assemble les données du bulletin, prêtes pour genererBulletinPdf ou pour l'API JSON. */
export function construireBulletinData(p: ParamsBulletin): BulletinData {
  const { matieres, moyenneGenerale } = calculerResume(p.enseignements);
  const { trimestre, anneeScolaire } = decouperTrimestre(p.trimestreNom);
  return {
    eleveNom: p.eleveNom,
    classe: p.classe,
    trimestre,
    anneeScolaire,
    moyenneGenerale,
    rang: p.rang,
    effectif: p.effectif,
    mention: p.mention,
    appreciationConseil: p.appreciationConseil,
    matieres,
  };
}
