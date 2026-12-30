import type { ReactNode } from 'react';

export function Table({ headers, rows, empty = 'Aucun élément', loading }: {
  headers: string[];
  rows: { key: number; cells: ReactNode[] }[];
  empty?: string;
  loading?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-slate-500">
          <tr>{headers.map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.key}>{row.cells.map((c, i) => <td key={i} className="px-3 py-2">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="py-6 text-center text-sm text-slate-500">{loading ? 'Chargement…' : empty}</p>}
    </div>
  );
}

export function RowButton({ danger, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }) {
  return (
    <button
      type="button"
      className={`mr-3 cursor-pointer text-sm font-medium hover:underline disabled:cursor-not-allowed disabled:opacity-40 ${danger ? 'text-red-600' : 'text-indigo-600'}`}
      {...props}
    />
  );
}
