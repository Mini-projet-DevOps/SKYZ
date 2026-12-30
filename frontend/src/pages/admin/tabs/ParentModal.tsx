import { useState } from 'react';
import { parentsApi } from '../../../api/parents.api';
import { usersApi } from '../../../api/users.api';
import type { User } from '../../../api/types';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Input, Select } from '../../../components/ui/Form';
import { Modal } from '../../../components/ui/Modal';
import { RowButton, Table } from '../../../components/ui/Table';
import { useAction, useAsync } from '../../../hooks/useAsync';

export function ParentModal({ parent, onClose }: { parent: User; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('');
  const children = useAsync(() => parentsApi.children(parent.id), [parent.id]);
  const eleves = useAsync(() => usersApi.list({ role: 'ELEVE', search, limit: 100, sortBy: 'nom', order: 'asc' }), [search]);
  const action = useAction(children.reload);
  const linked = new Set(children.data?.map((c) => c.id));
  const options = (eleves.data?.data ?? []).filter((e) => !linked.has(e.id));

  return (
    <Modal title={`Enfants de ${parent.prenom} ${parent.nom}`} onClose={onClose}>
      <Alert message={action.error || children.error || eleves.error} />
      <Table
        loading={children.loading}
        empty="Aucun enfant lié"
        headers={['Élève', 'Classe', '']}
        rows={(children.data ?? []).map((c) => ({
          key: c.id,
          cells: [
            `${c.prenom} ${c.nom}`,
            c.classe?.nom ?? '—',
            <RowButton danger onClick={() => void action.run(() => parentsApi.unlink(parent.id, c.id))}>Délier</RowButton>,
          ],
        }))}
      />
      <div className="mt-4 space-y-3">
        <Input label="Chercher un élève" value={search} onChange={(e) => { setSearch(e.target.value); setSelected(''); }} />
        <Select label="Élève à lier" value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="">Choisir…</option>
          {options.map((e) => <option key={e.id} value={e.id}>{e.prenom} {e.nom} ({e.email})</option>)}
        </Select>
        <Button type="button" disabled={!selected || action.busy} onClick={async () => {
          if (await action.run(() => parentsApi.link(parent.id, Number(selected)))) setSelected('');
        }}>Lier</Button>
      </div>
    </Modal>
  );
}
