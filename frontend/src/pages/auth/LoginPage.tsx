import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import { HOME } from '../../auth/session';
import { useAuth } from '../../auth/useAuth';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Form';
import { errorMessage } from '../../hooks/useAsync';

export function LoginPage() {
  const user = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Déjà connecté (ou connexion réussie) : retour à la page demandée
  if (user) {
    const target = from && user.role === 'ADMIN' && from.startsWith('/admin') ? from : HOME[user.role];
    return <Navigate to={target} replace />;
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await authApi.login(email, password);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="material-symbols-outlined text-4xl text-indigo-600" aria-hidden="true">school</span>
          <h1 className="text-2xl font-bold text-slate-800">SKYZ</h1>
          <p className="text-sm text-slate-500">Connectez-vous à votre espace</p>
        </div>
        <Alert message={error} />
        <form onSubmit={submit} className="space-y-4">
          <Input label="Email" type="email" autoComplete="username" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Mot de passe" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
            Afficher le mot de passe
          </label>
          <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</Button>
        </form>
      </Card>
    </main>
  );
}
