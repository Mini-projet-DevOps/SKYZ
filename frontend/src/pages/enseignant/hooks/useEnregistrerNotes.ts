import { useState } from "react";
import {
  enregistrerNotes,
  type EnregistrerNotesDto,
  type Note,
} from "../services/notes";

interface EnregistrerState {
  data: Note[];
  error: string | null;
}

export function useEnregistrerNotes() {
  const [resultat, setResultat] = useState<EnregistrerState | null>(null);

  const [loadingEnregistrer, setLoading] = useState(false);

  const enregistrer = async (dto: EnregistrerNotesDto) => {
    if (loadingEnregistrer) return null;

    setLoading(true);
    setResultat(null);

    try {
      const data = await enregistrerNotes(dto);

      setResultat({
        data,
        error: null,
      });

      return data;
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de l'enregistrement.";

      setResultat({
        data: [],
        error: message,
      });

      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    enregistrer,
    dataEnregistrer: resultat?.data ?? [],
    loadingEnregistrer,
    errorEnregistrer: resultat?.error ?? null,
  };
}
