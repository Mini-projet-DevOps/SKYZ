export interface Eleve {
  id: number;
  nom: string;
  prenom: string;
  note: string;
  estAbsent: boolean;
  appreciation: string;
}

export type ModifierEleve = (id: number, modifications: Partial<Eleve>) => void;

// null = vide, NaN = saisie invalide
export function convertirNote(valeur: string): number | null {
  const v = valeur.trim().replace(",", ".");

  if (!v) return null;

  return /^\d{1,2}(\.\d{1,2})?$/.test(v) && Number(v) <= 20 ? Number(v) : NaN;
}
