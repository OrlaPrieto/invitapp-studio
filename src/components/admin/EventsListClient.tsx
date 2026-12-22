'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, ExternalLink } from 'lucide-react';
import type { EventRecord } from '@/engine/services/event.service';

export function EventsListClient({ initialEvents }: { initialEvents: EventRecord[] }) {
  const router = useRouter();
  const [events, setEvents] = useState<EventRecord[]>(initialEvents);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [eventType, setEventType] = useState<'wedding' | 'quinceanera'>('wedding');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateDraft(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const cleanSlug = slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '');
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug: cleanSlug,
          eventType,
          status: 'draft',
        }),
      });
      const data = (await res.json()) as { event?: EventRecord; error?: string };
      if (!res.ok || !data.event) {
        setError(data.error ?? 'No se pudo crear el borrador.');
        return;
      }
      setEvents((prev) => [data.event as EventRecord, ...prev]);
      router.push(`/admin/${data.event.id}`);
    } catch {
      setError('Error de red al crear el evento.');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Proyectos</h1>
          <p className="mt-1 text-sm text-slate-500">
            Administra tus invitaciones de Bodas y XV Años. Puedes guardar borradores incompletos y publicarlos cuando estén listos.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleCreateDraft}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          placeholder="Título (ej. XV Años Camila)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm"
        />
        <input
          type="text"
          required
          placeholder="slug-del-evento"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm"
        />
        <select
          value={eventType}
          onChange={(e) => setEventType(e.target.value as 'wedding' | 'quinceanera')}
          className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm"
        >
          <option value="wedding">Boda</option>
          <option value="quinceanera">XV Años</option>
        </select>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {creating ? 'Creando...' : 'Nuevo borrador'}
        </button>
        {error && <p className="text-xs text-red-600 sm:col-span-4">{error}</p>}
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {events.map((event) => (
          <div
            key={event.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium uppercase text-slate-600">
                  {event.eventType === 'quinceanera' ? 'XV Años' : 'Boda'}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                    event.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : event.status === 'archived'
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {event.status}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-slate-900">
                {event.title || '(Borrador sin título)'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">/{event.slug} · Tema: {event.theme.themeId}</p>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <Link
                href={`/admin/${event.id}`}
                className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800"
              >
                Abrir estudio
              </Link>
              <Link
                href={`/admin/${event.id}/guests`}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Invitados
              </Link>
              {event.status !== 'archived' && (
                <a
                  href={`/${event.slug}?preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 px-3 text-xs text-slate-700 hover:bg-slate-50"
                  aria-label="Ver vista previa"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
