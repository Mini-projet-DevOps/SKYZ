import type { UserRole } from '../auth/session';

export interface Ref { id: number; nom: string }
export interface Person extends Ref { prenom: string }
export interface ClasseRef extends Ref { niveau: string }

export interface User extends Person {
  email: string;
  role: UserRole;
  createdAt: string;
  classe: ClasseRef | null;
}

export interface Child extends Person { classe: ClasseRef | null }

export interface Page<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface Classe extends ClasseRef {
  _count: { eleves: number; enseignements: number };
}

export interface Matiere extends Ref {
  _count: { enseignements: number };
}

export interface Trimestre extends Ref {
  dateDebut: string;
  dateFin: string;
  maxEvaluationsParJour: number;
}

export interface Enseignement {
  id: number;
  coefficient: number;
  classe: ClasseRef;
  matiere: Ref;
  enseignant: Person;
}

export interface Stats {
  parRole: Record<UserRole, number>;
  totaux: Record<'utilisateurs' | 'classes' | 'matieres' | 'enseignements' | 'evaluations' | 'notes' | 'absences', number>;
  alertes: Record<'elevesSansClasse' | 'elevesSansParent' | 'classesSansAffectation' | 'enseignantsSansAffectation', number>;
  effectifs: { id: number; nom: string; eleves: number; matieres: number }[];
  enseignants: { id: number; nom: string; affectations: number }[];
  trimestreActif: { id: number; nom: string } | null;
}
