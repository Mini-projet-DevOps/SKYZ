import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, BookOpen, ClipboardList, GraduationCap, Layers, Link2, LogOut, Users, type LucideIcon } from 'lucide-react';
import { authApi } from '../api/auth.api';
import type { UserRole } from '../auth/session';
import { useAuth } from '../auth/useAuth';

export type { UserRole };

interface LayoutProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

const BADGE: Record<UserRole, string> = {
  ADMIN: 'bg-error-container text-on-error-container',
  DIRECTION: 'bg-indigo-100 text-indigo-700',
  ENSEIGNANT: 'bg-blue-100 text-blue-700',
  PARENT: 'bg-emerald-100 text-emerald-700',
  ELEVE: 'bg-sky-100 text-sky-700',
};

const NAV: Record<UserRole, { to: string; label: string; Icon: LucideIcon }[]> = {
  ADMIN: [
    { to: '/admin?onglet=utilisateurs', label: 'Utilisateurs', Icon: Users },
    { to: '/admin?onglet=structure', label: 'Structure', Icon: Layers },
    { to: '/admin?onglet=affectations', label: 'Affectations', Icon: Link2 },
    { to: '/admin/statistiques', label: 'Statistiques', Icon: BarChart3 },
  ],
  DIRECTION: [{ to: '/direction', label: 'Direction', Icon: ClipboardList }],
  ENSEIGNANT: [{ to: '/enseignant', label: 'Notes', Icon: BookOpen }],
  PARENT: [{ to: '/famille', label: 'Famille', Icon: Users }],
  ELEVE: [{ to: '/famille', label: 'Mes résultats', Icon: BookOpen }],
};

export function Layout({ title, subtitle, action, children }: LayoutProps) {
  const navigate = useNavigate();
  const user = useAuth();
  const { pathname, search } = useLocation();
  const here = pathname === '/admin' ? `/admin${search || '?onglet=utilisateurs'}` : pathname;

  const handleLogout = async () => {
    await authApi.logout().catch(() => undefined);
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface md:flex">
      <aside className="flex shrink-0 flex-col border-b border-border bg-surface md:sticky md:top-0 md:h-screen md:w-60 md:border-b-0 md:border-r">
        <Link to="/" className="flex items-center gap-2 px-5 py-4 text-xl font-bold">
          <GraduationCap className="text-indigo-600" aria-hidden /> SKYZ
        </Link>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col" aria-label="Navigation principale">
          {user && NAV[user.role].map(({ to, label, Icon }) => (
            <Link key={to} to={to} aria-current={here === to ? 'page' : undefined}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${here === to ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Icon size={18} aria-hidden />{label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-end gap-3 border-b border-border bg-surface px-6 py-3">
          {user ? (
            <>
              <span className="text-sm font-medium">{user.name}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE[user.role]}`}>{user.role}</span>
              <button type="button" onClick={handleLogout} title="Déconnexion" aria-label="Déconnexion" className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100">
                <LogOut size={18} aria-hidden />
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm font-medium text-indigo-600">Se connecter</Link>
          )}
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-headline text-2xl font-bold">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-on-surface-muted">{subtitle}</p>}
            </div>
            {action}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
