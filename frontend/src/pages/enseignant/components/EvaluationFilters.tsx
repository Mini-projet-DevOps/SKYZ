import { useEffect, useState } from "react";
import { Card } from "../../../components/ui/Card";
import { useEvaluations } from "../hooks/useEvaluations";
import { SelectField } from "./SelectField";
import {
  getTrimestres,
  type Enseignement,
  type Trimestre,
} from "../services/notes";

interface EvaluationFiltersProps {
  dataClasseMatiere: Enseignement[];
  loadingClasseMatiere: boolean;
  errorClasseMatiere: string | null;

  onEnseignementChange: (id: number | null) => void;
  onEvaluationChange: (id: number | null) => void;
  onTrimestreChange: (trimestre: Trimestre | null) => void;
}

export function EvaluationFilters({
  dataClasseMatiere,
  loadingClasseMatiere,
  errorClasseMatiere,
  onEnseignementChange,
  onEvaluationChange,
  onTrimestreChange,
}: EvaluationFiltersProps) {
  const [trimestres, setTrimestres] = useState<Trimestre[]>([]);
  const [trimestreId, setTrimestreId] = useState("");
  const [loadingTrimestres, setLoadingTrimestres] = useState(true);
  const [errorTrimestres, setErrorTrimestres] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getTrimestres(controller.signal)
      .then((data) => {
        setTrimestres(data);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== "AbortError") {
          setErrorTrimestres(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingTrimestres(false);
        }
      });

    return () => controller.abort();
  }, []);

  const [enseignementId, setEnseignementId] = useState("");
  const [evaluationId, setEvaluationId] = useState("");

  const classesMatieres = dataClasseMatiere.map((a) => ({
    value: String(a.id),
    label: `${a.classe.nom} - ${a.matiere.nom} (Coef. ${a.coefficient})`,
  }));

  const { dataEvaluation, loadingEvaluation, errorEvaluation } = useEvaluations(
    enseignementId ? Number(enseignementId) : null,
    trimestreId ? Number(trimestreId) : null,
  );

  const evaluations = dataEvaluation.map((e) => ({
    value: String(e.id),
    label: `${e.titre} - ${new Date(e.date).toLocaleDateString("fr-FR")} (Coef. ${e.coefficient})`,
  }));

  return (
    <Card>
      <div className="grid gap-4 md:grid-cols-3">
        <SelectField
          label="1. Classe & Matière affectées"
          options={classesMatieres}
          value={enseignementId}
          onChange={(id) => {
            setEnseignementId(id);
            setEvaluationId("");

            onEnseignementChange(id ? Number(id) : null);
            onEvaluationChange(null);
          }}
          loading={loadingClasseMatiere}
          error={errorClasseMatiere}
        />

        <SelectField
          label="1. Trimestre"
          options={trimestres.map((t) => ({
            value: String(t.id),
            label: t.nom,
          }))}
          value={trimestreId}
          onChange={(id) => {
            setTrimestreId(id);
            setEvaluationId("");

            const trimestre =
              trimestres.find((t) => t.id === Number(id)) ?? null;

            onTrimestreChange(trimestre);
            onEvaluationChange(null);
          }}
          loading={loadingTrimestres}
          error={errorTrimestres}
        />

        <SelectField
          label="2. Évaluation"
          options={evaluations}
          value={evaluationId}
          onChange={(id) => {
            setEvaluationId(id);
            onEvaluationChange(id ? Number(id) : null);
          }}
          loading={loadingEvaluation}
          error={errorEvaluation}
        />
      </div>
    </Card>
  );
}
