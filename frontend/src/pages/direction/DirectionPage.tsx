import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { apiFetch } from '../../services/api';

interface EnseignementOption {
  id: number;
  coefficient: number;
  classe: { id: number; nom: string };
  matiere: { id: number; nom: string };
}

interface EvaluationItem {
  id: number;
  titre: string;
  type: 'DEVOIR' | 'COMPOSITION' | 'CONTROLE';
  date: string;
  coefficient: number;
  enseignement: EnseignementOption;
  trimestre: {
    id: number;
    nom: string;
    maxEvaluationsParJour: number;
  };
}

export function DirectionPage() {
  const [activeTab, setActiveTab] = useState<'planification' | 'bulletins'>('planification');
  const [evaluations, setEvaluations] = useState<EvaluationItem[]>([]);
  const [enseignements, setEnseignements] = useState<EnseignementOption[]>([]);
  const [maxParJour, setMaxParJour] = useState<number>(2);
  const [trimestreId] = useState<number>(1);

  // Formulaire de nouvelle évaluation
  const [selectedClasseId, setSelectedClasseId] = useState<number | ''>('');
  const [selectedEnseignementId, setSelectedEnseignementId] = useState<number | ''>('');
  const [titre, setTitre] = useState('');
  const [type, setType] = useState<'DEVOIR' | 'COMPOSITION' | 'CONTROLE'>('COMPOSITION');
  const [date, setDate] = useState('');
  const [coefficient, setCoefficient] = useState<number>(2);

  // Filtre tableau
  const [filterClasseId, setFilterClasseId] = useState<string>('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const refreshData = async () => {
    try {
      const [evalsData, ensData] = await Promise.all([
        apiFetch<EvaluationItem[]>('/evaluations'),
        apiFetch<EnseignementOption[]>('/evaluations/enseignements'),
      ]);
      setEvaluations(evalsData);
      setEnseignements(ensData);
      if (evalsData.length > 0 && evalsData[0].trimestre) {
        setMaxParJour(evalsData[0].trimestre.maxEvaluationsParJour);
      }
    } catch {
      // Backend hors ligne
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<EvaluationItem[]>('/evaluations'),
      apiFetch<EnseignementOption[]>('/evaluations/enseignements'),
    ])
      .then(([evalsData, ensData]) => {
        if (!active) return;
        setEvaluations(evalsData);
        setEnseignements(ensData);
        if (evalsData.length > 0 && evalsData[0].trimestre) {
          setMaxParJour(evalsData[0].trimestre.maxEvaluationsParJour);
        }
        if (ensData.length > 0) {
          setSelectedClasseId(ensData[0].classe.id);
          setSelectedEnseignementId(ensData[0].id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Liste unique des classes disponibles
  const classesUniques = Array.from(
    new Map(enseignements.map((e) => [e.classe.id, e.classe])).values(),
  );

  // Matières filtrées selon la classe choisie
  const matieresPourClasse = enseignements.filter((e) => e.classe.id === Number(selectedClasseId));

  const handleClasseChange = (newClasseId: number) => {
    setSelectedClasseId(newClasseId);
    const firstEns = enseignements.find((e) => e.classe.id === newClasseId);
    setSelectedEnseignementId(firstEns ? firstEns.id : '');
  };

  const handleUpdateQuota = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await apiFetch(`/evaluations/trimestre/${trimestreId}/quota`, {
        method: 'PATCH',
        body: JSON.stringify({ maxEvaluationsParJour: Number(maxParJour) }),
      });
      setSuccessMsg(`Quota journalier mis à jour : maximum ${maxParJour} évaluation(s) par jour.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du quota.');
    }
  };

  const handleCreateEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedEnseignementId) {
      setErrorMsg('Veuillez sélectionner une classe et une matière.');
      return;
    }

    try {
      await apiFetch('/evaluations', {
        method: 'POST',
        body: JSON.stringify({
          titre,
          type,
          date: new Date(date).toISOString(),
          coefficient: Number(coefficient),
          enseignementId: Number(selectedEnseignementId),
          trimestreId,
        }),
      });
      setTitre('');
      setDate('');
      setSuccessMsg('Évaluation planifiée avec succès !');
      await refreshData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Impossible de planifier cette évaluation.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/evaluations/${id}`, { method: 'DELETE' });
      await refreshData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la suppression.');
    }
  };

  const filteredEvaluations = filterClasseId
    ? evaluations.filter((ev) => ev.enseignement?.classe?.id === Number(filterClasseId))
    : evaluations;

  return (
    <Layout
      title="Espace Direction"
      subtitle="Pilotage du calendrier des examens, règles métier et clôture des bulletins scolaires."
    >
      {/* Onglets horizontaux fidèles à la maquette Stitch */}
      <div className="flex gap-6 border-b border-border mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('planification')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'planification'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-muted hover:text-on-surface'
          }`}
        >
          Planification des Examens
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bulletins')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'bulletins'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-muted hover:text-on-surface'
          }`}
        >
          Clôture & Génération des Bulletins
        </button>
      </div>

      {activeTab === 'planification' ? (
        <>
          {/* Bandeau Règle Métier */}
          <Card className="mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary mt-0.5">tune</span>
                <div>
                  <h2 className="text-sm font-semibold text-on-surface">
                    Règle métier — Nombre maximal d’évaluations par jour et par classe
                  </h2>
                  <p className="text-xs text-on-surface-muted">
                    Empêche la surcharge des élèves lors de la planification du trimestre.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-on-surface-muted">Max :</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={maxParJour}
                  onChange={(e) => setMaxParJour(Number(e.target.value))}
                  className="w-16 px-2.5 py-1.5 border border-border rounded-lg text-sm text-center font-semibold"
                />
                <span className="text-xs text-on-surface-muted mr-2">évaluations/jour</span>
                <Button onClick={handleUpdateQuota}>Mettre à jour</Button>
              </div>
            </div>
          </Card>

          {/* Bannière Erreur / Succès */}
          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-error-container border border-error text-on-error-container text-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-base mt-0.5">error</span>
              <div>
                <p className="font-semibold">Quota journalier atteint ou erreur de planification</p>
                <p className="text-xs mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-base">check_circle</span>
              <span>{successMsg}</span>
            </div>
          )}

          {/* Formulaire Planifier une nouvelle évaluation */}
          <Card title="Planifier une nouvelle évaluation" className="mb-6">
            <form onSubmit={handleCreateEvaluation} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Classe</label>
                <select
                  value={selectedClasseId}
                  onChange={(e) => handleClasseChange(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-surface"
                >
                  {classesUniques.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Matière</label>
                <select
                  value={selectedEnseignementId}
                  onChange={(e) => setSelectedEnseignementId(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-surface"
                >
                  {matieresPourClasse.map((ens) => (
                    <option key={ens.id} value={ens.id}>
                      {ens.matiere.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'DEVOIR' | 'COMPOSITION' | 'CONTROLE')}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-surface"
                >
                  <option value="COMPOSITION">COMPOSITION</option>
                  <option value="DEVOIR">DEVOIR</option>
                  <option value="CONTROLE">CONTROLE</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Titre</label>
                <input
                  type="text"
                  required
                  placeholder="Algorithmique T1"
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Coefficient</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={coefficient}
                  onChange={(e) => setCoefficient(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                />
              </div>

              <div className="md:col-span-6 flex justify-end mt-2">
                <Button type="submit" className="inline-flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">event_available</span>
                  <span>Planifier l’évaluation</span>
                </Button>
              </div>
            </form>
          </Card>

          {/* Tableau Examens planifiés */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold text-on-surface">Examens planifiés</h2>
              <select
                value={filterClasseId}
                onChange={(e) => setFilterClasseId(e.target.value)}
                className="px-3 py-1.5 border border-border rounded-lg text-sm bg-surface"
              >
                <option value="">Toutes les classes</option>
                {classesUniques.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase text-on-surface-muted">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Classe</th>
                    <th className="py-3 px-4">Matière</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Titre</th>
                    <th className="py-3 px-4">Coef.</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredEvaluations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-on-surface-muted">
                        Aucune évaluation planifiée.
                      </td>
                    </tr>
                  ) : (
                    filteredEvaluations.map((ev) => (
                      <tr key={ev.id} className="hover:bg-surface-subtle">
                        <td className="py-3 px-4 font-medium">
                          {new Date(ev.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="py-3 px-4 font-semibold">{ev.enseignement?.classe?.nom}</td>
                        <td className="py-3 px-4">{ev.enseignement?.matiere?.nom}</td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                            {ev.type}
                          </span>
                        </td>
                        <td className="py-3 px-4">{ev.titre}</td>
                        <td className="py-3 px-4">{ev.coefficient}</td>
                        <td className="py-3 px-4 text-right">
                          <Button variant="danger" onClick={() => handleDelete(ev.id)}>
                            Supprimer
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : (
        /* Onglet 2 : Clôture & Génération des Bulletins */
        <Card>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div className="flex gap-4">
              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Classe</label>
                <select className="px-3 py-2 border border-border rounded-lg text-sm bg-surface min-w-44">
                  {classesUniques.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-muted mb-1">Trimestre</label>
                <select className="px-3 py-2 border border-border rounded-lg text-sm bg-surface min-w-48">
                  <option>Trimestre 1 - 2026/2027</option>
                </select>
              </div>
            </div>

            <Button
              onClick={() =>
                setSuccessMsg(
                  'Demande de génération des bulletins PDF transmise (module Zakari en cours d’intégration).',
                )
              }
              className="inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">picture_as_pdf</span>
              <span>Générer les bulletins PDF</span>
            </Button>
          </div>

          {successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              {successMsg}
            </div>
          )}

          <p className="text-sm text-on-surface-muted py-8 text-center border border-dashed border-border rounded-xl">
            Les moyennes générales, rangs et décisions du conseil s’afficheront ici dès que les notes auront été saisies par les enseignants.
          </p>
        </Card>
      )}
    </Layout>
  );
}
