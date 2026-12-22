'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, EyeOff, Music2 } from 'lucide-react';
import type { EventRecord } from '@/engine/services/event.service';
import type {
  GuestbookAdminEntry,
  SongSuggestionRecord,
} from '@/engine/schemas/social.schema';

interface GuestbookModerationClientProps {
  event: EventRecord;
  initialEntries: GuestbookAdminEntry[];
  initialSongs: SongSuggestionRecord[];
}

export function GuestbookModerationClient({
  event,
  initialEntries,
  initialSongs,
}: GuestbookModerationClientProps) {
  const [entries, setEntries] = useState<GuestbookAdminEntry[]>(initialEntries);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggleApproval(entryId: string, approved: boolean) {
    setBusyId(entryId);
    try {
      const res = await fetch(`/api/events/${event.id}/guestbook`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId, approved }),
      });
      const data = (await res.json()) as { entry?: GuestbookAdminEntry };
      if (res.ok && data.entry) {
        setEntries((prev) => prev.map((item) => (item.id === entryId ? data.entry! : item)));
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/admin/${event.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al dashboard
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Firmas y Música · {event.title}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Moderación de Libro de Firmas */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
            Moderación del Libro de Firmas ({entries.length})
          </h2>
          {entries.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              Aún no hay mensajes enviados por los invitados.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{entry.author}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        entry.approved
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {entry.approved ? 'Aprobada' : 'Pendiente'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{entry.message}</p>
                  {entry.audioUrl && (
                    <audio controls src={entry.audioUrl} className="mt-2 h-8 w-full" />
                  )}
                  <div className="mt-3 flex gap-2">
                    {!entry.approved ? (
                      <button
                        type="button"
                        disabled={busyId === entry.id}
                        onClick={() => toggleApproval(entry.id, true)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Aprobar y mostrar
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === entry.id}
                        onClick={() => toggleApproval(entry.id, false)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Ocultar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Sugerencias de Música */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Music2 className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
              Canciones Sugeridas ({initialSongs.length})
            </h2>
          </div>
          {initialSongs.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              Aún no hay canciones sugeridas para el DJ.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {initialSongs.map((song) => (
                <li key={song.id} className="py-3">
                  <p className="text-sm font-medium text-slate-900">
                    {song.title} — <span className="text-slate-600">{song.artist}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Sugerida por {song.guestName}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
