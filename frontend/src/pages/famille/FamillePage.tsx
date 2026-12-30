import { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { apiFetch } from '../../services/api';

// --- Contrat avec l'API (backend/src/bulletins) ---------------------------------
interface Enfant {
  id: number;
  prenom: string;
  nom: string;
  classe: string | null;
}

interface TrimestreOption {
  id: number;
  nom: string;
}

interface NoteBulletin {
  valeur: number | null;
  absent: boolean;
}

interface MatiereBulletin {
  nom: string;
  coefficient: number;
  notes: NoteBulletin[];
  moyenne: number | null;
  appreciation: string;
}

interface Bulletin {
  eleveNom: string;
  classe: string;
  trimestre: string;
  anneeScolaire: string;
  moyenneGenerale: number | null;
  rang: number | null;
  effectif: number;
  mention: string | null;
  appreciationConseil: string | null;
  matieres: MatiereBulletin[];
}

interface ResultatBulletin {
  cle: string;
  bulletin: Bulletin | null;
  erreur: string | null;
}

// apiFetch renvoie du JSON : le PDF se télécharge donc avec un fetch dédié
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// --- Petits utilitaires ----------------------------------------------------------
const formaterNote = (n: number | null): string => (n === null ? '—' : n.toFixed(2));
const formaterRang = (rang: number | null, effectif: number): string =>
  rang === null ? '—' : `${rang}${rang === 1 ? 'er' : 'ème'} / ${effectif}`;

const nomFichier = (b: Bulletin): string =>
  `bulletin-${b.eleveNom}-${b.trimestre}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + '.pdf';

export function FamillePage() {
  const [enfants, setEnfants] = useState<Enfant[]>([]);
  const [trimestres, setTrimestres] = useState<TrimestreOption[]>([]);
  const [enfantId, setEnfantId] = useState<number | null>(null);
  const [trimestreId, setTrimestreId] = useState<number | null>(null);
  const [resultat, setResultat] = useState<ResultatBulletin | null>(null);
  const [chargementInitial, setChargementInitial] = useState(true);
  const [telechargement, setTelechargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Le chargement est déduit de la clé demandée : aucun setState synchrone dans l'effet.
  const cle = enfantId !== null && trimestreId !== null ? `${enfantId}-${trimestreId}` : null;
  const resultatCourant = resultat !== null && resultat.cle === cle ? resultat : null;
  const chargementBulletin = cle !== null && resultatCourant === null;
  // pendant le chargement d'un autre bulletin, on garde l'ancien affiché (légèrement estompé)
  const bulletin = resultatCourant ? resultatCourant.bulletin : (resultat?.bulletin ?? null);
  const erreurAffichee = erreur ?? resultatCourant?.erreur ?? null;

  // 1) enfants rattachés au compte + trimestres disponibles
  useEffect(() => {
    let annule = false;
    Promise.all([apiFetch<Enfant[]>('/bulletins/enfants'), apiFetch<TrimestreOption[]>('/bulletins/trimestres')])
      .then(([listeEnfants, listeTrimestres]) => {
        if (annule) return;
        setEnfants(listeEnfants);
        setTrimestres(listeTrimestres);
        setEnfantId(listeEnfants[0]?.id ?? null);
        setTrimestreId(listeTrimestres[0]?.id ?? null);
      })
      .catch((e: unknown) => {
        if (!annule) setErreur(e instanceof Error ? e.message : 'Chargement impossible');
      })
      .finally(() => {
        if (!annule) setChargementInitial(false);
      });
    return () => {
      annule = true;
    };
  }, []);

  // 2) bulletin de l'enfant sélectionné pour le trimestre choisi
  useEffect(() => {
    if (enfantId === null || trimestreId === null) return;
    const cleDemandee = `${enfantId}-${trimestreId}`;
    let annule = false;
    apiFetch<Bulletin>(`/bulletins/${enfantId}?trimestreId=${trimestreId}`)
      .then((b) => {
        if (!annule) setResultat({ cle: cleDemandee, bulletin: b, erreur: null });
      })
      .catch((e: unknown) => {
        if (annule) return;
        const message = e instanceof Error ? e.message : 'Chargement du bulletin impossible';
        setResultat({ cle: cleDemandee, bulletin: null, erreur: message });
      });
    return () => {
      annule = true;
    };
  }, [enfantId, trimestreId]);

  function choisirEnfant(id: number) {
    setErreur(null);
    setEnfantId(id);
  }

  function choisirTrimestre(id: number) {
    setErreur(null);
    setTrimestreId(id);
  }

  async function telechargerPdf() {
    if (!bulletin || enfantId === null || trimestreId === null) return;
    setTelechargement(true);
    setErreur(null);
    try {
      const token = localStorage.getItem('skyz_token');
      const reponse = await fetch(`${API_URL}/bulletins/${enfantId}/pdf?trimestreId=${trimestreId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!reponse.ok) throw new Error(`Téléchargement impossible (erreur ${reponse.status})`);
      const url = URL.createObjectURL(await reponse.blob());
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = nomFichier(bulletin);
      lien.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Téléchargement impossible');
    } finally {
      setTelechargement(false);
    }
  }

  const selecteurs = (
    <div className="flex flex-wrap items-center gap-2">
      {trimestres.length > 0 && (
        <>
          <label htmlFor="famille-trimestre" className="sr-only">
            Trimestre
          </label>
          <select
            id="famille-trimestre"
            value={trimestreId ?? ''}
            onChange={(e) => choisirTrimestre(Number(e.target.value))}
            className="border border-border rounded-lg px-3 py-2 bg-white text-sm text-on-surface"
          >
            {trimestres.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nom}
              </option>
            ))}
          </select>
        </>
      )}
      {enfants.map((e) => (
        <Button key={e.id} variant={e.id === enfantId ? 'primary' : 'secondary'} onClick={() => choisirEnfant(e.id)}>
          {e.prenom}
          {e.classe ? ` (${e.classe})` : ''}
        </Button>
      ))}
    </div>
  );

  return (
    <Layout
      title="Espace Famille — Bulletins & Résultats"
      subtitle="Consultez les notes détaillées, appréciations et bulletins officiels de vos enfants."
      action={selecteurs}
    >
      {erreurAffichee && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreurAffichee}
        </div>
      )}

      {chargementInitial && <p className="text-on-surface-muted">Chargement…</p>}

      {!chargementInitial && enfants.length === 0 && !erreurAffichee && (
        <Card title="Aucun enfant rattaché">
          <p className="text-slate-600">Aucun élève n'est rattaché à ce compte.</p>
        </Card>
      )}

      {chargementBulletin && !bulletin && <p className="text-on-surface-muted">Chargement du bulletin…</p>}

      {bulletin && (
        <div className={chargementBulletin ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <Card>
              <p className="text-sm text-on-surface-muted">Moyenne générale du trimestre</p>
              <p className="mt-3 font-mono text-4xl font-semibold text-indigo-600">
                {formaterNote(bulletin.moyenneGenerale)}
                <span className="ml-2 text-2xl">/ 20</span>
              </p>
            </Card>

            <Card>
              <p className="text-sm text-on-surface-muted">Rang dans la classe</p>
              <p className="mt-3 font-mono text-4xl font-semibold text-on-surface">
                {formaterRang(bulletin.rang, bulletin.effectif)}
              </p>
            </Card>

            <Card>
              <p className="text-sm text-on-surface-muted">Décision / Mention</p>
              <div className="mt-4">
                {bulletin.mention ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      workspace_premium
                    </span>
                    {bulletin.mention}
                  </span>
                ) : (
                  <span className="text-on-surface-muted">—</span>
                )}
              </div>
            </Card>

            <Card className="bg-indigo-50 border-indigo-100">
              <p className="text-sm font-medium text-indigo-700">Document officiel</p>
              <Button className="mt-3 w-full" onClick={telechargerPdf} disabled={telechargement}>
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    description
                  </span>
                  {telechargement ? 'Génération du PDF…' : 'Télécharger le bulletin (PDF)'}
                </span>
              </Button>
            </Card>
          </div>

          <Card
            title={`Résultats détaillés — ${bulletin.eleveNom} (${bulletin.classe})`}
          >
            {bulletin.matieres.length === 0 ? (
              <p className="text-on-surface-muted">Aucune matière pour ce trimestre.</p>
            ) : (
              <div className="overflow-x-auto -mx-6">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-surface-subtle text-on-surface-muted">
                    <tr>
                      <th className="px-6 py-3 font-medium">Matière</th>
                      <th className="px-3 py-3 font-medium">Coefficient</th>
                      <th className="px-3 py-3 font-medium">Détail des évaluations</th>
                      <th className="px-3 py-3 font-medium">Moyenne de la matière</th>
                      <th className="px-6 py-3 font-medium">Appréciation du professeur</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulletin.matieres.map((m) => (
                      <tr key={m.nom} className="border-t border-border">
                        <td className="px-6 py-4 font-semibold text-on-surface">{m.nom}</td>
                        <td className="px-3 py-4 font-mono text-on-surface-muted">Coef. {m.coefficient}</td>
                        <td className="px-3 py-4">
                          <div className="flex flex-wrap gap-2">
                            {m.notes.length === 0 && <span className="text-on-surface-muted">—</span>}
                            {m.notes.map((n, i) => (
                              <span
                                key={i}
                                className={
                                  n.absent
                                    ? 'rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700'
                                    : 'rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-xs text-indigo-700'
                                }
                              >
                                {n.absent || n.valeur === null ? 'Absent' : n.valeur.toFixed(1)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-4 font-mono font-semibold text-on-surface">
                          {m.moyenne === null ? '—' : `${formaterNote(m.moyenne)} / 20`}
                        </td>
                        <td className="px-6 py-4 text-on-surface-muted">{m.appreciation || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {bulletin.appreciationConseil && (
            <Card title="Appréciation du conseil de classe" className="mt-6">
              <p className="text-slate-700">{bulletin.appreciationConseil}</p>
            </Card>
          )}
        </div>
      )}
    </Layout>
  );
}

export default FamillePage;
