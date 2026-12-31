export interface Option {
  value: string;
  label: string;
}

export function SelectField({
  label,
  options,
  value,
  onChange,
  loading = false,
  error = null,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  loading?: boolean;
  error?: string | null;
}) {
  const placeholder = loading
    ? "Chargement..."
    : options.length === 0
      ? "Aucune donnée disponible"
      : "Sélectionner...";

  return (
    <label className="grid gap-1.5 text-xs font-bold text-on-surface">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={loading || !!error || options.length === 0}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal disabled:opacity-50"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
