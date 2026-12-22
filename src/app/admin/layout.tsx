import type { ReactNode } from 'react';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              IA
            </span>
            <div>
              <p className="text-sm font-semibold leading-none text-slate-900">InvitApp Studio</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Panel Administrativo · Bodas y XV Años</p>
            </div>
          </Link>
          <div className="flex items-center gap-3 text-xs">
            <Link href="/admin" className="text-slate-600 hover:text-slate-900">
              Proyectos
            </Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</div>
    </div>
  );
}
