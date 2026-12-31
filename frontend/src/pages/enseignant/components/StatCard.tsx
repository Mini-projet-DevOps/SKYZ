import { Card } from "../../../components/ui/Card";

export function StatCard({
  label,
  value,
  color = "text-on-surface",
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <Card className="!p-4">
      <p className="text-xs font-semibold text-on-surface-muted">{label}</p>
      <p className={`mt-2 font-mono text-2xl font-bold ${color}`}>{value}</p>
    </Card>
  );
}
