export interface MoyenneEleve {
  eleveId: string | number;
  /** null si l'élève n'a aucune moyenne (pas de note) */
  moyenne: number | null;
}

export interface ResultatRang extends MoyenneEleve {
  /** null si l'élève n'est pas classé */
  rang: number | null;
  /** nombre d'élèves de la classe (classés ou non) */
  effectif: number;
}

const arrondir = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Calcule le rang de chaque élève d'une classe à partir de sa moyenne générale.
 * - classement décroissant ;
 * - les moyennes sont comparées arrondies à 2 décimales ;
 * - ex æquo : même rang, le suivant saute (1, 2, 2, 4) ;
 * - un élève sans moyenne n'est pas classé (rang null) mais compte dans l'effectif.
 * Chaque eleveId doit être unique dans la liste.
 */
export function calculerRangs(moyennes: MoyenneEleve[]): ResultatRang[] {
  const effectif = moyennes.length;

  const classes = moyennes
    .filter((m) => m.moyenne !== null && Number.isFinite(m.moyenne))
    .map((m) => ({ eleveId: m.eleveId, valeur: arrondir(m.moyenne as number) }))
    .sort((a, b) => b.valeur - a.valeur);

  const rangs = new Map<string | number, number>();
  classes.forEach((m, i) => {
    const precedent = classes[i - 1];
    const rang =
      precedent && precedent.valeur === m.valeur ? (rangs.get(precedent.eleveId) as number) : i + 1;
    rangs.set(m.eleveId, rang);
  });

  return moyennes.map((m) => ({
    ...m,
    rang: rangs.get(m.eleveId) ?? null,
    effectif,
  }));
}
