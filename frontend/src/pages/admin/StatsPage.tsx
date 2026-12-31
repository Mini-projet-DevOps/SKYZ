import { statsApi } from '../../api/stats.api';
import { InscriptionsCard } from './InscriptionsCard';
import { Layout } from '../../components/Layout';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAsync } from '../../hooks/useAsync';

function Bars({ items, empty }: { items: { label: string; value: number }[]; empty: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="max-h-80 space-y-2 overflow-y-auto">
      {items.map((i, index) => (
        <li key={index} className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-2 text-sm">
          <span className="truncate text-slate-600" title={i.label}>{i.label}</span>
          <span className="h-3 rounded-full bg-slate-100">
            <span className="block h-3 rounded-full bg-indigo-500" style={{ width: `${(i.value / max) * 100}%` }} />
          </span>
          <span className="text-right font-medium">{i.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function StatsPage() {
  const { data, error, loading, reload } = useAsync(statsApi.overview);

  return (
    <Layout
      title="Statistiques"
      subtitle={data?.trimestreActif?.nom ?? 'Vue d’ensemble de l’établissement'}
      action={<Button type="button" variant="secondary" disabled={loading} onClick={() => void reload()}>Actualiser</Button>}
    >
      <Alert message={error} />
      {!data && loading && <p className="text-slate-500">Chargement…</p>}
      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ['Élèves', data.parRole.ELEVE],
              ['Enseignants', data.parRole.ENSEIGNANT],
              ['Classes', data.totaux.classes],
              ['Matières', data.totaux.matieres],
              ['Comptes', data.totaux.utilisateurs],
              ['Évaluations', data.totaux.evaluations],
              ['Notes saisies', data.totaux.notes],
              ['Absences aux évaluations', data.totaux.absences],
            ].map(([label, value]) => (
              <Card key={label}>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-3xl font-bold text-slate-800">{value}</p>
              </Card>
            ))}
          </div>

          <InscriptionsCard />

          <Card title="À vérifier">
            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                ['Élèves sans classe', data.alertes.elevesSansClasse],
                ['Élèves sans parent lié', data.alertes.elevesSansParent],
                ['Classes sans affectation', data.alertes.classesSansAffectation],
                ['Enseignants sans affectation', data.alertes.enseignantsSansAffectation],
              ].map(([label, value]) => (
                <li key={label} className={`flex justify-between rounded-lg px-4 py-2 text-sm ${value ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Élèves par classe">
              <Bars empty="Aucune classe" items={data.effectifs.map((c) => ({ label: c.nom, value: c.eleves }))} />
            </Card>
            <Card title="Affectations par enseignant">
              <Bars empty="Aucun enseignant" items={data.enseignants.map((t) => ({ label: t.nom, value: t.affectations }))} />
            </Card>
          </div>
        </div>
      )}
    </Layout>
  );
}
