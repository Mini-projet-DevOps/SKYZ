import { useState } from 'react';
import { statsApi } from '../../api/stats.api';
import { Alert } from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import { useAsync } from '../../hooks/useAsync';

const PERIODS = [[1, 'Aujourd’hui'], [7, '7 jours'], [30, '30 jours'], [365, '12 mois']] as const;

export function InscriptionsCard() {
  const [jours, setJours] = useState(30);
  const { data, error } = useAsync(() => statsApi.inscriptions(jours), [jours]);
  const serie = data?.serie ?? [];
  const max = Math.max(1, ...serie.map((p) => p.value));
  const points = serie.map((p, i) => `${(i / Math.max(1, serie.length - 1)) * 600},${150 - (p.value / max) * 140}`).join(' ');

  return (
    <Card title="Évolution des inscriptions">
      <div className="mb-4 flex flex-wrap gap-1">
        {PERIODS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={jours === value} onClick={() => setJours(value)}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium ${jours === value ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
            {label}
          </button>
        ))}
      </div>
      <Alert message={error} />
      {data && (
        <>
          <p className="text-3xl font-bold text-slate-800">{data.total}</p>
          <p className="mb-3 text-sm text-slate-500">
            {data.evolution === null ? 'Aucune inscription sur la période précédente' : `${data.evolution > 0 ? '+' : ''}${data.evolution} % par rapport à la période précédente (${data.precedent})`}
          </p>
          <svg viewBox="-5 0 610 160" className="w-full" role="img" aria-label="Courbe des inscriptions">
            <polyline points={points} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinejoin="round" />
            {serie.map((p, i) => (
              <circle key={i} cx={(i / Math.max(1, serie.length - 1)) * 600} cy={150 - (p.value / max) * 140} r="4" fill="#4f46e5">
                <title>{`${p.label} : ${p.value}`}</title>
              </circle>
            ))}
          </svg>
          <div className="flex justify-between text-xs text-slate-500">
            <span>{serie[0]?.label}</span><span>{serie.at(-1)?.label}</span>
          </div>
        </>
      )}
    </Card>
  );
}
