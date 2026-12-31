import { useMemo } from "react";
import { convertirNote, type Eleve } from "../components/notes";

export function useStatistiquesEvaluation(eleves: Eleve[]) {
  return useMemo(() => {
    const notes = eleves
      .filter((eleve) => !eleve.estAbsent)
      .map((eleve) => convertirNote(eleve.note))
      .filter((note): note is number => Number.isFinite(note));

    const nombreAbsents = eleves.filter((eleve) => eleve.estAbsent).length;

    if (notes.length === 0) {
      return {
        moyenne: null,
        meilleureNote: null,
        plusBasseNote: null,
        nombreAbsents,
      };
    }

    const somme = notes.reduce((total, note) => total + note, 0);

    return {
      moyenne: somme / notes.length,
      meilleureNote: Math.max(...notes),
      plusBasseNote: Math.min(...notes),
      nombreAbsents,
    };
  }, [eleves]);
}
