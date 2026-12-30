import type { BulletinData } from './bulletin-types.js';
import { calculerRangs } from './rang.js';
import { calculerResume, construireBulletinData, type EnseignementBrut } from './construire-bulletin.js';

/**
 * Données d'une classe pour un trimestre, telles que la requête Prisma les renvoie :
 * pour chaque évaluation, les notes de TOUS les élèves (nécessaire pour calculer le rang).
 */
export interface NoteClasse {
  eleveId: number;
  valeur: number | null;
  estAbsent: boolean;
  appreciation: string | null;
}

export interface EvaluationClasse {
  date: Date;
  coefficient: number;
  notes: NoteClasse[];
}

export interface EnseignementClasse {
  matiere: string;
  coefficient: number;
  evaluations: EvaluationClasse[];
}

/** Ne garde, pour un élève, que SES notes (les appréciations des autres ne sortent jamais d'ici). */
export function extraireEnseignementsEleve(enseignements: EnseignementClasse[], eleveId: number): EnseignementBrut[] {
  return enseignements.map((ens) => ({
    matiere: ens.matiere,
    coefficient: ens.coefficient,
    evaluations: ens.evaluations.map((ev) => {
      const note = ev.notes.find((n) => n.eleveId === eleveId);
      return {
        date: ev.date,
        coefficient: ev.coefficient,
        note: note ? { valeur: note.valeur, estAbsent: note.estAbsent, appreciation: note.appreciation } : null,
      };
    }),
  }));
}

export interface ParamsComposition {
  eleve: { id: number; prenom: string; nom: string };
  classe: string;
  trimestreNom: string;
  /** tous les élèves de la classe (classés ou non) */
  elevesIds: number[];
  enseignements: EnseignementClasse[];
  /** décision et appréciation déjà enregistrées par la direction, si elles existent */
  mention: string | null;
  appreciationConseil: string | null;
}

/** Calcule le rang de l'élève dans sa classe puis assemble son bulletin. */
export function composerBulletin(p: ParamsComposition): BulletinData {
  const moyennes = p.elevesIds.map((id) => ({
    eleveId: id,
    moyenne: calculerResume(extraireEnseignementsEleve(p.enseignements, id)).moyenneGenerale,
  }));
  const rangs = calculerRangs(moyennes);
  const moi = rangs.find((r) => r.eleveId === p.eleve.id);

  return construireBulletinData({
    eleveNom: `${p.eleve.prenom} ${p.eleve.nom}`,
    classe: p.classe,
    trimestreNom: p.trimestreNom,
    enseignements: extraireEnseignementsEleve(p.enseignements, p.eleve.id),
    rang: moi?.rang ?? null,
    effectif: moi?.effectif ?? rangs.length,
    mention: p.mention,
    appreciationConseil: p.appreciationConseil,
  });
}
