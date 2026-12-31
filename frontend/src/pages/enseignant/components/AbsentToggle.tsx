interface AbsentToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function AbsentToggle({
  checked,
  onChange,
  disabled = false,
}: AbsentToggleProps) {
  return (
    <label
      className={`flex items-center gap-1.5 font-semibold ${
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      } ${checked ? "text-amber-800" : "text-on-surface-muted"}`}
    >
      <input
        type="checkbox"
        className="h-4 w-4 accent-amber-600"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      Absent
    </label>
  );
}
