import { useMemo, useState } from "react";
import { Layout } from "../../components/Layout";
import { EvaluationFilters } from "./components/EvaluationFilters";
import { GradesTable } from "./components/GradesTable";
import { StatsBar } from "./components/StatsBar";
import { SaveBar } from "./components/SaveBar";

import { useEleves } from "./hooks/useEleves";
import { useClassesMatieres } from "./hooks/useClassesMatieres";
import { useNotes } from "./hooks/useNotes";

import { convertirNote, type Eleve } from "./components/notes";

import { enregistrerNotes, type Trimestre } from "./services/notes";

// Une saisie est propre à un élève ET à une évaluation
const cleSaisie = (evaluationId: number | null, eleveId: number) =>
  `${evaluationId}-${eleveId}`;

export function EnseignantPage() {
  // 1. Sélections
  const [enseignementId, setEnseignementId] = useState<number | null>(null);
  const [evaluationId, setEvaluationId] = useState<number | null>(null);
  const [trimestreSelectionne, setTrimestreSelectionne] =
    useState<Trimestre | null>(null);

  // 2. États de sauvegarde
  const [refreshKey, setRefreshKey] = useState(0);
  const [statusSauvegarde, setStatusSauvegarde] = useState("");
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false);

  // 3. Récupérer les classes et matières
  const { dataClasseMatiere, loadingClasseMatiere, errorClasseMatiere } =
    useClassesMatieres();

  // 4. Retrouver l'enseignement sélectionné
  const enseignementSelectionne = dataClasseMatiere.find(
    (enseignement) => enseignement.id === enseignementId,
  );

  const classeId = enseignementSelectionne?.classe.id ?? null;

  // 5. Récupérer les élèves
  const { dataEleve, loadingEleve, errorEleve } = useEleves(classeId);

  // 6. Récupérer les notes
  const { dataNote, loadingNote, errorNote } = useNotes(
    evaluationId,
    refreshKey,
  );

  // 7. Stocker uniquement les saisies de l'enseignant
  const [saisies, setSaisies] = useState<Record<string, Partial<Eleve>>>({});

  // 8. Construire la liste des élèves avec leurs notes
  const eleves: Eleve[] = useMemo(() => {
    return dataEleve.map((eleve) => {
      const noteExistante = dataNote.find((note) => note.eleveId === eleve.id);

      return {
        ...eleve,
        note: noteExistante?.valeur?.toString() ?? "",
        estAbsent: noteExistante?.estAbsent ?? false,
        appreciation: noteExistante?.appreciation ?? "",
        ...saisies[cleSaisie(evaluationId, eleve.id)],
      };
    });
  }, [dataEleve, dataNote, saisies, evaluationId]);

  // 9. Vérifier les dates du trimestre
  const maintenant = new Date();

  const dateDebut = trimestreSelectionne
    ? new Date(trimestreSelectionne.dateDebut)
    : null;

  const dateFin = trimestreSelectionne
    ? new Date(trimestreSelectionne.dateFin)
    : null;

  // La dernière journée du trimestre reste accessible.
  if (dateFin) {
    dateFin.setUTCHours(23, 59, 59, 999);
  }

  const trimestreTermine =
    dateFin !== null && maintenant.getTime() > dateFin.getTime();

  const trimestrePasCommence =
    dateDebut !== null && maintenant.getTime() < dateDebut.getTime();

  const saisieAutorisee =
    trimestreSelectionne !== null && !trimestreTermine && !trimestrePasCommence;

  // 10. Modifier un élève
  const handleUpdateEleve = (id: number, modifications: Partial<Eleve>) => {
    if (!saisieAutorisee || evaluationId === null) return;

    const cle = cleSaisie(evaluationId, id);

    setSaisies((anciennesSaisies) => ({
      ...anciennesSaisies,
      [cle]: {
        ...anciennesSaisies[cle],
        ...modifications,
      },
    }));

    setStatusSauvegarde("");
  };

  // 11. Enregistrer les notes
  const handleSaveNotes = async () => {
    if (evaluationId === null || !saisieAutorisee || sauvegardeEnCours) {
      return;
    }

    const elevesModifies = eleves.filter(
      (eleve) => saisies[cleSaisie(evaluationId, eleve.id)] !== undefined,
    );

    if (elevesModifies.length === 0) {
      setStatusSauvegarde("Aucune modification à enregistrer.");
      return;
    }

    const notes = [];

    for (const eleve of elevesModifies) {
      const valeur = eleve.estAbsent ? null : convertirNote(eleve.note);

      if (!eleve.estAbsent && (valeur === null || Number.isNaN(valeur))) {
        setStatusSauvegarde(`Vérifie la note de ${eleve.prenom} ${eleve.nom}.`);
        return;
      }

      notes.push({
        eleveId: eleve.id,
        valeur,
        estAbsent: eleve.estAbsent,
        appreciation: eleve.appreciation.trim() || null,
      });
    }

    setSauvegardeEnCours(true);
    setStatusSauvegarde("Enregistrement en cours...");

    try {
      await enregistrerNotes({
        evaluationId,
        notes,
      });

      // Effacer uniquement les saisies de cette évaluation.
      setSaisies((anciennesSaisies) => {
        const nouvellesSaisies = { ...anciennesSaisies };

        elevesModifies.forEach((eleve) => {
          delete nouvellesSaisies[cleSaisie(evaluationId, eleve.id)];
        });

        return nouvellesSaisies;
      });

      // Recharger les notes depuis le backend.
      setRefreshKey((ancienneValeur) => ancienneValeur + 1);

      setStatusSauvegarde("Les notes ont été enregistrées avec succès.");
    } catch (error: unknown) {
      setStatusSauvegarde(
        error instanceof Error
          ? error.message
          : "Erreur lors de l'enregistrement des notes.",
      );
    } finally {
      setSauvegardeEnCours(false);
    }
  };

  // 12. Changement de trimestre
  const handleTrimestreChange = (trimestre: Trimestre | null) => {
    setTrimestreSelectionne(trimestre);
    setEvaluationId(null);
    setSaisies({});
    setStatusSauvegarde("");
  };

  return (
    <Layout
      title="Saisie des Notes & Appréciations"
      subtitle="Sélectionnez votre trimestre, votre enseignement et l'évaluation pour saisir les résultats de la classe."
    >
      <div className="space-y-6">
        {/* Filtres */}
        <EvaluationFilters
          dataClasseMatiere={dataClasseMatiere}
          loadingClasseMatiere={loadingClasseMatiere}
          errorClasseMatiere={errorClasseMatiere}
          onEnseignementChange={(id) => {
            setEnseignementId(id);
            setEvaluationId(null);
            setSaisies({});
            setStatusSauvegarde("");
          }}
          onEvaluationChange={(id) => {
            setEvaluationId(id);
            setStatusSauvegarde("");
          }}
          onTrimestreChange={handleTrimestreChange}
        />

        {/* Messages de chargement */}
        {loadingEleve && <p>Chargement des élèves...</p>}

        {loadingNote && <p>Chargement des notes...</p>}

        {/* Erreurs */}
        {errorEleve && <p className="text-sm text-red-500">{errorEleve}</p>}

        {errorNote && <p className="text-sm text-red-500">{errorNote}</p>}

        {/* Verrouillage du trimestre */}
        {trimestreTermine && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Ce trimestre est terminé. La consultation des notes reste possible,
            mais leur création et modification sont interdites.
          </div>
        )}

        {trimestrePasCommence && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            Ce trimestre n'a pas encore commencé. La saisie des notes est
            temporairement bloquée.
          </div>
        )}

        {/* Statistiques */}
        <StatsBar Eleves={eleves} />

        {/* Tableau : les élèves s'affichent dès le choix de la classe et matière */}
        {!loadingEleve && !loadingNote && enseignementId !== null && (
          <GradesTable
            students={eleves}
            onChange={handleUpdateEleve}
            disabled={!saisieAutorisee || evaluationId === null}
          />
        )}

        {/* Bouton d'enregistrement */}
        {evaluationId !== null && (
          <SaveBar
            status={statusSauvegarde}
            onSave={handleSaveNotes}
            disabled={
              evaluationId === null ||
              loadingNote ||
              loadingEleve ||
              sauvegardeEnCours ||
              Object.keys(saisies).length === 0 ||
              !saisieAutorisee
            }
          />
        )}
      </div>
    </Layout>
  );
}
