import { useState, type FormEvent } from 'react';
import { classesApi } from '../../../api/classes.api';
import { usersApi } from '../../../api/users.api';
import type { Classe, User } from '../../../api/types';
import type { UserRole } from '../../../auth/session';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input, Select } from '../../../components/ui/Form';
import { Modal } from '../../../components/ui/Modal';
import { RowButton, Table } from '../../../components/ui/Table';
import { useAction, useAsync } from '../../../hooks/useAsync';
import { ParentModal } from './ParentModal';

const ROLES: UserRole[] = ['ADMIN', 'DIRECTION', 'ENSEIGNANT', 'PARENT', 'ELEVE'];

export function UsersTab() {
  const [filters, setFilters] = useState({ page: 1, search: '', role: '' as UserRole | '' });
  const [edited, setEdited] = useState<User | 'new'>();
  const [parent, setParent] = useState<User>();
  const users = useAsync(() => usersApi.list({ ...filters, limit: 10 }), [filters]);
  const classes = useAsync(classesApi.list);
  const me = useAsync(usersApi.me);
  const action = useAction(users.reload);

  const remove = (u: User) => {
    if (confirm(`Supprimer ${u.prenom} ${u.nom} ?`)) void action.run(() => usersApi.remove(u.id));
  };

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Input label="Recherche" placeholder="Nom, prénom, email" value={filters.search} onChange={(e) => setFilters({ ...filters, page: 1, search: e.target.value })} />
        <Select label="Rôle" value={filters.role} onChange={(e) => setFilters({ ...filters, page: 1, role: e.target.value as UserRole | '' })}>
          <option value="">Tous</option>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </Select>
        <Button type="button" className="ml-auto" onClick={() => setEdited('new')}>Nouvel utilisateur</Button>
      </div>

      <Alert message={action.error || users.error} />
      <Table
        loading={users.loading}
        headers={['Nom', 'Email', 'Rôle', 'Classe', 'Actions']}
        rows={(users.data?.data ?? []).map((u) => ({
          key: u.id,
          cells: [
            `${u.prenom} ${u.nom}`,
            u.email,
            u.role,
            u.classe?.nom ?? '—',
            <>
              <RowButton onClick={() => setEdited(u)}>Modifier</RowButton>
              {u.role === 'PARENT' && <RowButton onClick={() => setParent(u)}>Enfants</RowButton>}
              <RowButton disabled={action.busy} onClick={() => void action.run(() => usersApi.revokeSession(u.id))}>Fermer la session</RowButton>
              <RowButton danger disabled={action.busy || u.id === me.data?.id} onClick={() => remove(u)}>Supprimer</RowButton>
            </>,
          ],
        }))}
      />

      {users.data && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>{users.data.meta.total} compte(s) · page {filters.page} / {Math.max(users.data.meta.totalPages, 1)}</span>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Précédent</Button>
            <Button type="button" variant="secondary" disabled={filters.page >= users.data.meta.totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Suivant</Button>
          </div>
        </div>
      )}

      {edited && (
        <UserModal
          user={edited === 'new' ? undefined : edited}
          isSelf={edited !== 'new' && edited.id === me.data?.id}
          classes={classes.data ?? []}
          onClose={() => setEdited(undefined)}
          onSaved={users.reload}
        />
      )}
      {parent && <ParentModal parent={parent} onClose={() => setParent(undefined)} />}
    </Card>
  );
}

function UserModal({ user, isSelf, classes, onClose, onSaved }: {
  user?: User;
  isSelf: boolean;
  classes: Classe[];
  onClose: () => void;
  onSaved: () => unknown;
}) {
  const [form, setForm] = useState({
    nom: user?.nom ?? '',
    prenom: user?.prenom ?? '',
    email: user?.email ?? '',
    motDePasse: '',
    role: user?.role ?? ('ELEVE' as UserRole),
    classeId: String(user?.classe?.id ?? ''),
  });
  const action = useAction(onSaved);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  const save = async () => {
    const { nom, prenom, email, motDePasse, role } = form;
    const classeId = role === 'ELEVE' && form.classeId ? Number(form.classeId) : undefined;

    if (!user) {
      await usersApi.create({ nom, prenom, email, motDePasse, role, classeId });
      return;
    }
    await usersApi.update(user.id, { nom, prenom, email });
    if (role !== user.role) await usersApi.changeRole(user.id, role);
    if (role === 'ELEVE' && classeId !== user.classe?.id) await usersApi.assignClasse(user.id, classeId ?? null);
    if (motDePasse) await usersApi.resetPassword(user.id, motDePasse);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await action.run(save)) onClose();
    else await onSaved(); // une partie des changements a pu être enregistrée
  };

  return (
    <Modal title={user ? 'Modifier le compte' : 'Nouvel utilisateur'} onClose={onClose}>
      <Alert message={action.error} />
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Prénom" required maxLength={60} value={form.prenom} onChange={set('prenom')} />
          <Input label="Nom" required maxLength={60} value={form.nom} onChange={set('nom')} />
        </div>
        <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
        <Input label={user ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe'} type="password" autoComplete="new-password" required={!user} minLength={8} maxLength={72} value={form.motDePasse} onChange={set('motDePasse')} />
        <Select label="Rôle" value={form.role} onChange={set('role')} disabled={isSelf}>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </Select>
        {form.role === 'ELEVE' && (
          <Select label="Classe" value={form.classeId} onChange={set('classeId')}>
            <option value="">Aucune</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </Select>
        )}
        <Button type="submit" disabled={action.busy}>Enregistrer</Button>
      </form>
    </Modal>
  );
}
