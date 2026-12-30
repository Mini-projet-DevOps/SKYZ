import { useEffect, useRef, type ReactNode } from 'react';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(32rem,92vw)] rounded-xl p-6 shadow-xl backdrop:bg-slate-900/40">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Fermer" className="cursor-pointer text-slate-500">✕</button>
      </div>
      {children}
    </dialog>
  );
}
