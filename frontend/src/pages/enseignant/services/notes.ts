import { apiFetch } from "../../../services/api";

export interface Enseignement {
  id: number;
  coefficient: number;
  classe: {
    id: number;
    nom: string;
  };
  matiere: {
    id: number;
    nom: string;
  };
}

export async function getClassesEtMatieres(
  signal?: AbortSignal,
): Promise<Enseignement[]> {
  try {
    return await apiFetch<Enseignement[]>("/notes/classes-matieres", {
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("404")) {
      return [];
    }

    throw error;
  }
}

export interface Evaluation {
  id: number;
  titre: string;
  date: string;
  coefficient: number;
}

export async function getEvaluations(
  enseignementId: number,
  trimestreId: number,
  signal?: AbortSignal,
): Promise<Evaluation[]> {
  try {
    return await apiFetch<Evaluation[]>(
      `/notes/evaluations/${enseignementId}/${trimestreId}`,
      { signal },
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes("404")) {
      return [];
    }

    throw error;
  }
}

export interface Eleves {
  id: number;
  nom: string;
  prenom: string;
}

export async function getElevesByClasse(
  classeId: number,
  signal?: AbortSignal,
): Promise<Eleves[]> {
  try {
    return await apiFetch<Eleves[]>(`/notes/classes/${classeId}/eleves`, {
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("404")) {
      return [];
    }
    throw error;
  }
}

export interface Note {
  id: number;
  eleveId: number;
  valeur: number | null;
  estAbsent: boolean;
  appreciation: string | null;
  eleve: {
    nom: string;
    prenom: string;
  };
}

export async function getNotesByEvaluation(
  evaluationId: number,
  signal?: AbortSignal,
): Promise<Note[]> {
  try {
    return await apiFetch<Note[]>(`/notes/evaluations/${evaluationId}/notes`, {
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("404")) {
      return [];
    }
    throw error;
  }
}

export interface NoteAEnregistrer {
  eleveId: number;
  valeur: number | null;
  estAbsent: boolean;
  appreciation: string | null;
}

export interface EnregistrerNotesDto {
  evaluationId: number;
  notes: NoteAEnregistrer[];
}

export async function enregistrerNotes(
  dto: EnregistrerNotesDto,
  signal?: AbortSignal,
): Promise<Note[]> {
  return apiFetch<Note[]>("/notes/enregistrer", {
    method: "POST",
    body: JSON.stringify(dto),
    signal,
  });
}

export interface Trimestre {
  id: number;
  nom: string;
  dateDebut: string;
  dateFin: string;
  maxEvaluationsParJour: number;
}

export async function getTrimestres(
  signal?: AbortSignal,
): Promise<Trimestre[]> {
  return apiFetch<Trimestre[]>("/trimestres", { signal });
}
