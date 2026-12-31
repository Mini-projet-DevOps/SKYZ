import { convertirNote } from "./notes";

interface NoteInputProps {
  value: string;
  absent: boolean;
  label: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function NoteInput({
  value,
  absent,
  label,
  onChange,
  disabled = false,
}: NoteInputProps) {
  const invalid = !absent && Number.isNaN(convertirNote(value));

  const format = () => {
    const n = convertirNote(value);
    if (n !== null && !Number.isNaN(n)) onChange(n.toFixed(2));
  };

  return (
    <input
      className={`w-28 rounded-lg border px-3 py-1.5 font-mono font-bold disabled:bg-surface-subtle disabled:text-on-surface-muted ${
        invalid ? "border-red-600 bg-red-50" : "border-border"
      }`}
      inputMode="decimal"
      aria-label={label}
      aria-invalid={invalid}
      disabled={disabled || absent}
      value={absent ? "Absent" : value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={format}
    />
  );
}