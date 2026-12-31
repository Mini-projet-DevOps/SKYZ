import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Form';
import { RowButton, Table } from '../../../components/ui/Table';
import { useAction, useAsync } from '../../../hooks/useAsync';

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'date' | 'number';
}

interface Props<T> {
  title: string;
  fields: FieldDef[];
  api: {
    list: () => Promise<T[]>;
    create: (data: never) => Promise<unknown>;
    update: (id: number, data: never) => Promise<unknown>;
    remove: (id: number) => Promise<unknown>;
  };
  extra?: { header: string; render: (item: T) => ReactNode };
}

/** Liste + formulaire partagés par les classes, matières et trimestres. */
export function CrudSection<T extends { id: number; nom: string }>({ title, fields, api, extra }: Props<T>) {
  const items = useAsync(api.list);
  const action = useAction(items.reload);
  const [editing, setEditing] = useState<number>();
  const [form, setForm] = useState<Record<string, string>>({});

  const format = (item: T, f: FieldDef) => {
    const value = String((item as Record<string, unknown>)[f.name] ?? '');
    return f.type === 'date' ? value.slice(0, 10) : value;
  };
  const reset = () => {
    setEditing(undefined);
    setForm({});
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const data = Object.fromEntries(
      fields.map((f) => [f.name, f.type === 'number' ? Number(form[f.name]) : form[f.name]]),
    ) as never;
    if (await action.run(() => (editing ? api.update(editing, data) : api.create(data)))) reset();
  };

  return (
    <Card title={title}>
      <Alert message={action.error || items.error} />
      <form onSubmit={submit} className="mb-4 flex flex-wrap items-end gap-3">
        {fields.map((f) => (
          <Input key={f.name} label={f.label} type={f.type ?? 'text'} min={f.type === 'number' ? 1 : undefined} max={f.type === 'number' ? 10 : undefined} required value={form[f.name] ?? ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
        ))}
        <Button type="submit" disabled={action.busy}>{editing ? 'Enregistrer' : 'Ajouter'}</Button>
        {editing && <Button type="button" variant="secondary" onClick={reset}>Annuler</Button>}
      </form>
      <Table
        loading={items.loading}
        headers={[...fields.map((f) => f.label), ...(extra ? [extra.header] : []), 'Actions']}
        rows={(items.data ?? []).map((item) => ({
          key: item.id,
          cells: [
            ...fields.map((f) => format(item, f)),
            ...(extra ? [extra.render(item)] : []),
            <>
              <RowButton onClick={() => {
                setEditing(item.id);
                setForm(Object.fromEntries(fields.map((f) => [f.name, format(item, f)])));
              }}>Modifier</RowButton>
              <RowButton danger disabled={action.busy} onClick={() => {
                if (confirm(`Supprimer « ${item.nom} » ?`)) void action.run(() => api.remove(item.id)).then((ok) => ok && reset());
              }}>Supprimer</RowButton>
            </>,
          ],
        }))}
      />
    </Card>
  );
}
