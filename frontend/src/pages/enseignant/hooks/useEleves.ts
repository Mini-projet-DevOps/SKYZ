import { useEffect, useState } from "react";
import { getElevesByClasse, type Eleves } from "../services/notes";

interface EleveState {
  classeId: number;
  data: Eleves[];
  error: string | null;
}

export function useEleves(classeId: number | null) {
  const [resultat, setResultat] = useState<EleveState | null>(null);

  const selectionInvalide = classeId === null;

  useEffect(() => {
    if (classeId === null) {
      return;
    }

    const controller = new AbortController();

    getElevesByClasse(classeId, controller.signal)
      .then((data) => {
        setResultat({
          classeId,
          data,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setResultat({
          classeId,
          data: [],
          error:
            error instanceof Error
              ? error.message
              : "Impossible de récupérer les élèves.",
        });
      });

    return () => controller.abort();
  }, [classeId]);

  const resultatCorrespond =
    resultat !== null && resultat.classeId === classeId;

  return {
    dataEleve: !selectionInvalide && resultatCorrespond ? resultat.data : [],

    loadingEleve: !selectionInvalide && !resultatCorrespond,

    errorEleve:
      !selectionInvalide && resultatCorrespond ? resultat.error : null,
  };
}
