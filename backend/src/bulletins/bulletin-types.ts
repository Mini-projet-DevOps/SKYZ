/**
 * Données nécessaires pour générer un bulletin trimestriel.
 * Ce type est indépendant de Prisma : un service (à écrire ensuite) transforme
 * les données de la base en BulletinData, ce qui rend le PDF facile à tester.
 */
export interface NoteBulletin {
  /** null si l'élève était absent (pas de note) */
  valeur: number | null;
  absent: boolean;
}

export interface MatiereBulletin {
  nom: string;
  coefficient: number;
  notes: NoteBulletin[];
  /** moyenne de la matière sur 20, null s'il n'y a aucune note */
  moyenne: number | null;
  appreciation: string;
}

export interface BulletinData {
  eleveNom: string;
  classe: string;
  trimestre: string; // ex. "Trimestre 1"
  anneeScolaire: string; // ex. "2026/2027"
  moyenneGenerale: number | null;
  rang: number | null;
  effectif: number;
  /** ex. "Tableau d'honneur", ou null */
  mention: string | null;
  appreciationConseil: string | null;
  matieres: MatiereBulletin[];
}
