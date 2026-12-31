interface CommentInputProps {
  value: string;
  label: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function CommentInput({
  value,
  label,
  onChange,
  disabled = false,
}: CommentInputProps) {
  return (
    <input
      className="w-full rounded-lg border border-border bg-surface px-4 py-1.5 disabled:bg-surface-subtle disabled:text-on-surface-muted"
      aria-label={label}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}