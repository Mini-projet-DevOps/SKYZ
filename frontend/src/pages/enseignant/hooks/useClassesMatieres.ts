import { useEffect, useState } from "react";
import { getClassesEtMatieres, type Enseignement } from "../services/notes";

export function useClassesMatieres() {
  const [dataClasseMatiere, setData] = useState<Enseignement[]>([]);
  const [loadingClasseMatiere, setLoading] = useState(true);
  const [errorClasseMatiere, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getClassesEtMatieres(controller.signal)
      .then(setData)
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== "AbortError") {
          setError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return {
    dataClasseMatiere,
    loadingClasseMatiere,
    errorClasseMatiere,
  };
}
