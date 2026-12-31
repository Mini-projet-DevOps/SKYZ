import { useSearchParams } from 'react-router-dom';
import { Layout } from '../../components/Layout';
import { AffectationsTab } from './tabs/AffectationsTab';
import { StructureTab } from './tabs/StructureTab';
import { UsersTab } from './tabs/UsersTab';

const TABS = [
  { id: 'utilisateurs', label: 'Utilisateurs', Content: UsersTab },
  { id: 'structure', label: 'Structure', Content: StructureTab },
  { id: 'affectations', label: 'Affectations', Content: AffectationsTab },
];

export function AdminPage() {
  const [params, setParams] = useSearchParams();
  const active = TABS.find((t) => t.id === params.get('onglet')) ?? TABS[0];

  return (
    <Layout title="Administration & Structure" subtitle="Comptes, classes, matières, trimestres et affectations">
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab === active}
            onClick={() => setParams({ onglet: tab.id })}
            className={`cursor-pointer border-b-2 px-4 py-2 text-sm font-medium ${tab === active ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <active.Content />
    </Layout>
  );
}
