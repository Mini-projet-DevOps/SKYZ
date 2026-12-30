import { useState, type FormEvent } from 'react';
import { classesApi } from '../../../api/classes.api';
import { enseignementsApi } from '../../../api/enseignements.api';
import { matieresApi } from '../../../api/matieres.api';
import { usersApi } from '../../../api/users.api';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input, Select } from '../../../components/ui/Form';
import { RowButton, Table } from '../../../components/ui/Table';
import { useAction, useAsync } from '../../../hooks/useAsync';

const EMPTY = { classeId: '', matiereId: '', enseignantId: '', coefficient: '1' };

export function AffectationsTab() {
  const list = useAsync(() => enseignementsApi.list());
  const refs = useAsync(async () => {
    const [classes, matieres, teachers] = await Promise.all([
      classesApi.list(),
      matieresApi.list(),
      usersApi.list({ role: 'ENSEIGNANT', limit: 100, sortBy: 'nom', order: 'asc' }),
    ]);
    return { classes, matieres, teachers: teachers.data };
  });
  const action = useAction(list.reload);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<number>();
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  const reset = () => { setEditing(undefined); setForm(EMPTY); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const change = { enseignantId: Number(form.enseignantId), coefficient: Number(form.coefficient) };
    const ok = await action.run(() =>
      editing
        ? enseignementsApi.update(editing, change)
        : enseignementsApi.create({ ...change, classeId: Number(form.classeId), matiereId: Number(form.matiereId) }),
    );
    if (ok) reset();
  };

  return (
    <Card title="Affectations des enseignants">
      <Alert message={action.error || list.error || refs.error} />
      <form onSubmit={submit} className="mb-4 flex flex-wrap items-end gap-3">
        <Select label="Classe" required disabled={!!editing} value={form.classeId} onChange={set('classeId')}>
          <option value="">Choisir…</option>
          {refs.data?.classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </Select>
        <Select label="Matière" required disabled={!!editing} value={form.matiereId} onChange={set('matiereId')}>
          <option value="">Choisir…</option>
          {refs.data?.matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
        </Select>
        <Select label="Enseignant" required value={form.enseignantId} onChange={set('enseignantId')}>
          <option value="">Choisir…</option>
          {refs.data?.teachers.map((t) => <option key={t.id} value={t.id}>{t.prenom} {t.nom}</option>)}
        </Select>
        <Input label="Coefficient" type="number" min="0.5" max="20" step="0.5" required value={form.coefficient} onChange={set('coefficient')} />
        <Button type="submit" disabled={action.busy}>{editing ? 'Enregistrer' : 'Affecter'}</Button>
        {editing && <Button type="button" variant="secondary" onClick={reset}>Annuler</Button>}
      </form>
      <Table
        loading={list.loading}
        headers={['Classe', 'Matière', 'Enseignant', 'Coefficient', 'Actions']}
        rows={(list.data ?? []).map((a) => ({
          key: a.id,
          cells: [
            a.classe.nom,
            a.matiere.nom,
            `${a.enseignant.prenom} ${a.enseignant.nom}`,
            a.coefficient,
            <>
              <RowButton onClick={() => {
                setEditing(a.id);
                setForm({ classeId: String(a.classe.id), matiereId: String(a.matiere.id), enseignantId: String(a.enseignant.id), coefficient: String(a.coefficient) });
              }}>Modifier</RowButton>
              <RowButton danger disabled={action.busy} onClick={() => {
                if (confirm('Supprimer cette affectation ?')) void action.run(() => enseignementsApi.remove(a.id)).then((ok) => ok && reset());
              }}>Supprimer</RowButton>
            </>,
          ],
        }))}
      />
    </Card>
  );
}
