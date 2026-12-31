import { StatCard } from "./StatCard";
import type { Eleve } from "./notes";
import { useStatistiquesEvaluation } from "../hooks/useStatistiquesEvaluation";

export function StatsBar({ Eleves }: { Eleves: Eleve[] }) {
  const statistiques = useStatistiquesEvaluation(Eleves);

  const format = (n: number | null) =>
    n === null ? "—" : `${n.toFixed(2)} / 20`;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Moyenne de la classe"
        value={format(statistiques.moyenne)}
        color="text-indigo-600"
      />

      <StatCard
        label="Note la plus haute"
        value={format(statistiques.meilleureNote)}
      />

      <StatCard
        label="Note la plus basse"
        value={format(statistiques.plusBasseNote)}
      />

      <StatCard
        label="Nombre d'absents"
        value={statistiques.nombreAbsents}
        color="text-amber-800"
      />
    </div>
  );
}
