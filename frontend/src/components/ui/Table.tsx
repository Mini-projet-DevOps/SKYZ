import { isValidElement, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ArrowUpDown, Inbox, Loader2, Pencil, Search, Trash2, Unlink, Users, LogOut, type LucideIcon } from 'lucide-react';

const BADGES: Record<string, string> = {
  ADMIN: 'bg-red-50 text-red-700', DIRECTION: 'bg-indigo-50 text-indigo-700',
  ENSEIGNANT: 'bg-blue-50 text-blue-700', PARENT: 'bg-emerald-50 text-emerald-700', ELEVE: 'bg-sky-50 text-sky-700',
};
const text = (c: ReactNode) => (typeof c === 'string' || typeof c === 'number' ? String(c) : '');

export function Table({ headers, rows, empty = 'Aucun élément', loading, local = true }: {
  headers: string[];
  rows: { key: number; cells: ReactNode[] }[];
  empty?: string;
  loading?: boolean;
  /** false : la recherche et la pagination sont déjà faites par le serveur */
  local?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 }>();
  const [page, setPage] = useState(0);

  let shown = rows.filter((r) => r.cells.some((c) => text(c).toLowerCase().includes(search.toLowerCase())) || !search);
  if (sort) shown = [...shown].sort((a, b) => sort.dir * text(a.cells[sort.col]).localeCompare(text(b.cells[sort.col]), 'fr', { numeric: true }));
  const pages = local ? Math.max(1, Math.ceil(shown.length / 10)) : 1;
  const current = Math.min(page, pages - 1);
  if (local) shown = shown.slice(current * 10, current * 10 + 10);

  return (
    <div>
      {local && (
        <label className="relative mb-3 block max-w-xs">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" aria-hidden />
          <input aria-label="Rechercher" placeholder="Rechercher" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </label>
      )}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-3 font-semibold" aria-sort={sort?.col === i ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
                  {local && h && h !== 'Actions' ? (
                    <button type="button" className="inline-flex cursor-pointer items-center gap-1" onClick={() => setSort({ col: i, dir: sort?.col === i && sort.dir === 1 ? -1 : 1 })}>
                      {h}<ArrowUpDown size={13} className={sort?.col === i ? 'text-indigo-600' : 'text-slate-400'} aria-hidden />
                    </button>
                  ) : h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((row) => (
              <tr key={row.key} className="transition-colors hover:bg-indigo-50/40">
                {row.cells.map((c, i) => (
                  <td key={i} className="px-4 py-3">
                    {BADGES[text(c)] ? <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${BADGES[text(c)]}`}>{c}</span> : isValidElement(c) ? <div className="flex gap-1">{c}</div> : c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && (
          <div className="flex flex-col items-center gap-2 py-10 text-sm text-slate-500">
            {loading ? <Loader2 className="animate-spin" aria-hidden /> : <Inbox aria-hidden />}
            {loading ? 'Chargement…' : search ? 'Aucun résultat pour cette recherche' : empty}
          </div>
        )}
      </div>
      {pages > 1 && (
        <div className="mt-3 flex items-center justify-end gap-3 text-sm text-slate-600">
          <button type="button" className="cursor-pointer disabled:opacity-40" disabled={!current} onClick={() => setPage(current - 1)}>Précédent</button>
          <span>Page {current + 1} sur {pages}</span>
          <button type="button" className="cursor-pointer disabled:opacity-40" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Suivant</button>
        </div>
      )}
    </div>
  );
}

const ICONS: Record<string, LucideIcon> = { Modifier: Pencil, Supprimer: Trash2, Délier: Unlink, Enfants: Users, 'Fermer la session': LogOut };

export function RowButton({ danger, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }) {
  const label = String(children);
  const Icon = ICONS[label];
  return (
    <button type="button" title={label} aria-label={label}
      className={`cursor-pointer rounded-lg p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${danger ? 'text-red-600 hover:bg-red-50' : 'text-indigo-600 hover:bg-indigo-50'}`}
      {...props}>
      {Icon ? <Icon size={17} aria-hidden /> : children}
    </button>
  );
}
