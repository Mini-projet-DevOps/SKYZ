
import { useEffect, useState } from "react";
import { getNotesByEvaluation, type Note } from "../services/notes";

interface NoteState {
  evaluationId: number;
  refreshKey: number;
  data: Note[];
  error: string | null;
}

export function useNotes(
  evaluationId: number | null,
  refreshKey = 0,
) {
  const [resultat, setResultat] = useState<NoteState | null>(null);

  const selectionInvalide = evaluationId === null;

  useEffect(() => {
    if (evaluationId === null) return;

    const controller = new AbortController();

    getNotesByEvaluation(evaluationId, controller.signal)
      .then((data) => {
        setResultat({
          evaluationId,
          refreshKey,
          data,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setResultat({
          evaluationId,
          refreshKey,
          data: [],
          error:
            error instanceof Error
              ? error.message
              : "Impossible de récupérer les notes.",
        });
      });

    return () => controller.abort();
  }, [evaluationId, refreshKey]);

  const resultatCorrespond =
    resultat !== null &&
    resultat.evaluationId === evaluationId &&
    resultat.refreshKey === refreshKey;

  return {
    dataNote: !selectionInvalide && resultatCorrespond ? resultat.data : [],
    loadingNote: !selectionInvalide && !resultatCorrespond,
    errorNote: !selectionInvalide && resultatCorrespond ? resultat.error : null,
  };
}
