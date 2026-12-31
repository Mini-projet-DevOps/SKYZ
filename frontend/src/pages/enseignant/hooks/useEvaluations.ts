import { useEffect, useState } from "react";
import { getEvaluations, type Evaluation } from "../services/notes";

interface EvaluationState {
  enseignementId: number;
  trimestreId: number;
  data: Evaluation[];
  error: string | null;
}

export function useEvaluations(
  enseignementId: number | null,
  trimestreId: number | null,
) {
  const [resultat, setResultat] = useState<EvaluationState | null>(null);

  const selectionInvalide = enseignementId === null || trimestreId === null;

  useEffect(() => {
    if (enseignementId === null || trimestreId === null) {
      return;
    }

    const controller = new AbortController();

    getEvaluations(enseignementId, trimestreId, controller.signal)
      .then((data) => {
        setResultat({
          enseignementId,
          trimestreId,
          data,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== "AbortError") {
          setResultat({
            enseignementId,
            trimestreId,
            data: [],
            error: error.message,
          });
        }
      });

    return () => controller.abort();
  }, [enseignementId, trimestreId]);

  const resultatCorrespond =
    resultat !== null &&
    resultat.enseignementId === enseignementId &&
    resultat.trimestreId === trimestreId;

  return {
    dataEvaluation:
      !selectionInvalide && resultatCorrespond ? resultat.data : [],

    loadingEvaluation: !selectionInvalide && !resultatCorrespond,

    errorEvaluation:
      !selectionInvalide && resultatCorrespond ? resultat.error : null,
  };
}
