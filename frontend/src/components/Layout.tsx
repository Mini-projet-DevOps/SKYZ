import React from 'react';
import { useNavigate } from 'react-router-dom';

export type UserRole = 'ADMIN' | 'DIRECTION' | 'ENSEIGNANT' | 'PARENT' | 'ELEVE';

interface LayoutProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

const ROLE_CONFIG: Record<UserRole, { name: string; badgeClass: string; path: string }> = {
  ADMIN: { name: 'Claire Dubois', badgeClass: 'bg-error-container text-on-error-container', path: '/admin' },
  DIRECTION: { name: 'Jean-Luc Martin', badgeClass: 'bg-indigo-100 text-indigo-700', path: '/direction' },
  ENSEIGNANT: { name: 'Karim Mansouri', badgeClass: 'bg-blue-100 text-blue-700', path: '/enseignant' },
  PARENT: { name: 'Nadia Benali', badgeClass: 'bg-emerald-100 text-emerald-700', path: '/famille' },
  ELEVE: { name: 'Yanis Benali', badgeClass: 'bg-sky-100 text-sky-700', path: '/famille' },
};

export function Layout({ title, subtitle, action, children }: LayoutProps) {
  const navigate = useNavigate();

  const currentRole = (localStorage.getItem('skyz_role') as UserRole) || 'ADMIN';
  const userName = localStorage.getItem('skyz_user_name') || ROLE_CONFIG[currentRole].name;

  const handleDevRoleChange = (newRole: UserRole) => {
    localStorage.setItem('skyz_role', newRole);
    navigate(ROLE_CONFIG[newRole].path);
  };

  const handleLogout = () => {
    localStorage.removeItem('skyz_token');
    localStorage.removeItem('skyz_role');
    localStorage.removeItem('skyz_user_name');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface">
      {/* Header exact des maquettes Stitch */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
          {/* Gauche : Logo SKYZ */}
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-headline-lg text-primary" aria-hidden="true">
              school
            </span>
            <span className="font-headline text-headline-md font-bold text-on-surface">SKYZ</span>
          </div>

          {/* Centre : Sélecteur de trimestre actif */}
          <div className="flex items-center gap-gutter-sm bg-surface-subtle border border-border rounded-full px-gutter-md py-gutter-xs">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true"></span>
            <label htmlFor="trimester-select" className="sr-only">Trimestre actif</label>
            <select
              id="trimester-select"
              className="bg-transparent border-0 p-0 pr-gutter-sm font-label text-label-md text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="1">Trimestre 1 - 2026/2027</option>
              <option value="2">Trimestre 2 - 2026/2027</option>
              <option value="3">Trimestre 3 - 2026/2027</option>
            </select>
          </div>

          {/* Droite : Sélecteur Dev, Utilisateur connecté, Badge rôle, Déconnexion */}
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md">
            <select
              value={currentRole}
              onChange={(e) => handleDevRoleChange(e.target.value as UserRole)}
              className="text-xs border border-border rounded px-2 py-1 bg-surface-subtle text-on-surface-muted"
              title="Basculer de rôle (Mode Dev)"
            >
              <option value="ADMIN">Dev: ADMIN</option>
              <option value="DIRECTION">Dev: DIRECTION</option>
              <option value="ENSEIGNANT">Dev: ENSEIGNANT</option>
              <option value="PARENT">Dev: PARENT</option>
              <option value="ELEVE">Dev: ELEVE</option>
            </select>

            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-lg font-medium text-on-surface hidden sm:inline">
                {userName}
              </span>
              <span
                role="status"
                className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-semibold ${ROLE_CONFIG[currentRole].badgeClass}`}
              >
                {currentRole}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-surface text-on-surface border border-border rounded font-label text-label-md hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-headline text-2xl font-bold text-on-surface">{title}</h1>
            {subtitle && <p className="text-sm text-on-surface-muted mt-1">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}
