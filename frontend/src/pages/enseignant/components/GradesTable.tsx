import { Card } from "../../../components/ui/Card";
import { StudentRow } from "./StudentRow";
import type { Eleve, ModifierEleve } from "./notes";

interface GradesTableProps {
  students: Eleve[];
  onChange: ModifierEleve;
  disabled?: boolean;
}

export function GradesTable({
  students,
  onChange,
  disabled = false,
}: GradesTableProps) {
  return (
    <Card className="!p-0 overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-surface-subtle text-left text-xs text-on-surface-muted">
          <tr>
            {[
              "Élève (Nom Prénom)",
              "Note (/20)",
              "Absent",
              "Appréciation individuelle",
            ].map((h) => (
              <th key={h} className="px-4 py-2.5">
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <StudentRow
              key={student.id}
              student={student}
              onChange={onChange}
              disabled={disabled}
            />
          ))}
        </tbody>
      </table>
    </Card>
  );
}