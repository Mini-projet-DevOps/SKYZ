import { Button } from "../../../components/ui/Button";

interface SaveBarProps {
  status: string;
  onSave: () => void;
  disabled?: boolean;
}

export function SaveBar({ status, onSave, disabled = false }: SaveBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-4">
      <span role="status" className="text-sm text-on-surface-muted">
        {status}
      </span>

      <Button
        type="button"
        onClick={onSave}
        disabled={disabled}
        className="inline-flex items-center gap-2"
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          save
        </span>
        Enregistrer les notes
      </Button>
    </div>
  );
}
