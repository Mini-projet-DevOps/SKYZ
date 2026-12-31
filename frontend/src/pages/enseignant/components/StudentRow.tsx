import { AbsentToggle } from "./AbsentToggle";
import { CommentInput } from "./CommentInput";
import { NoteInput } from "./NoteInput";
import type { Eleve, ModifierEleve } from "./notes";

interface StudentRowProps {
  student: Eleve;
  onChange: ModifierEleve;
  disabled?: boolean;
}

export function StudentRow({
  student,
  onChange,
  disabled = false,
}: StudentRowProps) {
  const { id, nom, prenom, note, estAbsent, appreciation } = student;

  return (
    <tr
      className={`border-t border-border ${
        estAbsent ? "bg-surface-subtle" : ""
      }`}
    >
      <td className="px-4 py-2 font-semibold">
        {nom} {prenom}
      </td>

      <td className="px-4 py-2">
        <NoteInput
          value={note}
          absent={estAbsent}
          disabled={disabled}
          label={`Note de ${prenom} ${nom}`}
          onChange={(v) => onChange(id, { note: v })}
        />
      </td>

      <td className="px-4 py-2">
        <AbsentToggle
          checked={estAbsent}
          disabled={disabled}
          onChange={(v) => onChange(id, { estAbsent: v })}
        />
      </td>

      <td className="px-4 py-2">
        <CommentInput
          value={appreciation}
          disabled={disabled}
          label={`Appréciation de ${prenom} ${nom}`}
          onChange={(v) => onChange(id, { appreciation: v })}
        />
      </td>
    </tr>
  );
}