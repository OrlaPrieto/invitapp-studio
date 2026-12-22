'use client';

import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { AVAILABLE_BLOCK_KEYS, type BlockKey } from '@/engine/schemas/block-keys';
import { useI18n } from '@/engine/i18n/I18nProvider';
import { pickLocalized } from '@/engine/i18n/messages';
import type { EventRecord } from '@/engine/services/event.service';
import type { ThemeManifest } from '@/themes/types';
import { PhotoUploader } from './PhotoUploader';

export type EditorTab = 'general' | BlockKey;

interface BlockContentEditorProps {
  event: EventRecord;
  activeTab: EditorTab;
  onSelectTab: (tab: EditorTab) => void;
  manifest?: ThemeManifest;
  saving: boolean;
  onSavePatch: (patch: Partial<EventRecord>, message?: string) => Promise<void>;
}

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function BlockContentEditor({
  event,
  activeTab,
  onSelectTab,
  manifest,
  saving,
  onSavePatch,
}: BlockContentEditorProps) {
  const { locale } = useI18n();
  const isEs = locale === 'es';

  /* Local editable drafts initialized from current event */
  const [title, setTitle] = useState(event.title);
  const [eventDateLocal, setEventDateLocal] = useState(toDatetimeLocalValue(event.eventDate));
  const [honorees, setHonorees] = useState(event.honorees);

  const [hero, setHero] = useState(event.blockData.hero ?? {});
  const [hosts, setHosts] = useState(event.blockData.hosts ?? {});
  const [countdown, setCountdown] = useState(event.blockData.countdown ?? {});
  const [gallery, setGallery] = useState(
    event.blockData.gallery ?? { subtitle: '', layout: 'editorial' as const, photos: [] }
  );
  const [itinerary, setItinerary] = useState(
    event.blockData.itinerary ?? { items: [], enableAddToCalendar: true }
  );
  const [rsvp, setRsvp] = useState(event.blockData.rsvp ?? {});
  const [gifts, setGifts] = useState(
    event.blockData.gifts ?? { introText: '', registries: [] }
  );
  const [music, setMusic] = useState(
    event.blockData.music ?? { promptText: '', maxSuggestionsPerGuest: 2 }
  );
  const [guestbook, setGuestbook] = useState(
    event.blockData.guestbook ?? {
      promptText: '',
      allowVoiceNotes: false,
      requireModeration: true,
    }
  );
  const [hotels, setHotels] = useState(
    event.blockData.hotels ?? { travelGuideUrl: '', hotels: [] }
  );

  async function handleSaveCurrentTab(e: React.FormEvent) {
    e.preventDefault();
    const okMsg = isEs ? 'Contenido guardado y vista previa actualizada.' : 'Content saved and preview updated.';

    if (activeTab === 'general') {
      const isoDate = eventDateLocal ? new Date(eventDateLocal).toISOString() : '';
      await onSavePatch({ title, eventDate: isoDate, honorees }, okMsg);
      return;
    }

    const nextBlockData = { ...event.blockData };
    if (activeTab === 'hero') nextBlockData.hero = hero;
    if (activeTab === 'hosts') nextBlockData.hosts = hosts;
    if (activeTab === 'countdown') nextBlockData.countdown = countdown;
    if (activeTab === 'gallery') nextBlockData.gallery = gallery;
    if (activeTab === 'itinerary') nextBlockData.itinerary = itinerary;
    if (activeTab === 'rsvp') nextBlockData.rsvp = rsvp;
    if (activeTab === 'gifts') nextBlockData.gifts = gifts;
    if (activeTab === 'music') nextBlockData.music = music;
    if (activeTab === 'guestbook') nextBlockData.guestbook = guestbook;
    if (activeTab === 'hotels') nextBlockData.hotels = hotels;

    await onSavePatch({ blockData: nextBlockData }, okMsg);
  }

  return (
    <section
      id="block-content-editor"
      className="rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
          {isEs ? 'Editor de Contenido' : 'Content Editor'}
        </h2>
        <span className="text-xs text-slate-400">
          {isEs ? 'Edita cada sección y guarda para ver cambios' : 'Edit each section and save to update preview'}
        </span>
      </div>

      {/* Section tabs */}
      <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => onSelectTab('general')}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'general'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {isEs ? 'General' : 'General'}
        </button>
        {AVAILABLE_BLOCK_KEYS.map((key) => {
          const meta = manifest?.blockLabels[key];
          const label = meta ? pickLocalized(meta.title, locale) : key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSaveCurrentTab} className="mt-5 space-y-4">
        {/* GENERAL */}
        {activeTab === 'general' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {isEs ? 'Título del evento' : 'Event title'}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {isEs ? 'Fecha y hora del evento' : 'Event date & time'}
                </label>
                <input
                  type="datetime-local"
                  value={eventDateLocal}
                  onChange={(e) => setEventDateLocal(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase text-slate-600">
                  {isEs ? 'Protagonistas (1 para XV Años, 2 para Boda)' : 'Honorees (1–2)'}
                </p>
                {honorees.length < 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      setHonorees((prev) => [
                        ...prev,
                        { id: `h-${Date.now()}`, name: '', roleLabel: '', bio: '', attributes: [] },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {isEs ? 'Agregar protagonista' : 'Add honoree'}
                  </button>
                )}
              </div>
              {honorees.map((honoree, idx) => (
                <div key={honoree.id || idx} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder={isEs ? 'Nombre completo' : 'Full name'}
                    value={honoree.name ?? ''}
                    onChange={(e) =>
                      setHonorees((prev) =>
                        prev.map((h, i) => (i === idx ? { ...h, name: e.target.value } : h))
                      )
                    }
                    className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={isEs ? 'Rol (ej. La Novia, Quinceañera)' : 'Role (e.g. Bride, Honoree)'}
                      value={honoree.roleLabel ?? ''}
                      onChange={(e) =>
                        setHonorees((prev) =>
                          prev.map((h, i) => (i === idx ? { ...h, roleLabel: e.target.value } : h))
                        )
                      }
                      className="min-h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setHonorees((prev) => prev.filter((_, i) => i !== idx))}
                      className="inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 px-2.5 text-red-600 hover:bg-red-50"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder={isEs ? 'Semblanza breve (opcional)' : 'Short bio (optional)'}
                    value={honoree.bio ?? ''}
                    onChange={(e) =>
                      setHonorees((prev) =>
                        prev.map((h, i) => (i === idx ? { ...h, bio: e.target.value } : h))
                      )
                    }
                    className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm sm:col-span-2"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HERO */}
        {activeTab === 'hero' && (
          <div className="space-y-3">
            <PhotoUploader
              label={
                isEs
                  ? 'Foto principal de portada (recomendado retrato vertical 3:4 o 9:16)'
                  : 'Main hero portrait photo (vertical 3:4 or 9:16 recommended)'
              }
              value={hero.coverImageUrl}
              onChange={(url) => setHero({ ...hero, coverImageUrl: url })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Texto superior (Eyebrow)' : 'Eyebrow'}
              </label>
              <input
                type="text"
                value={hero.eyebrow ?? ''}
                onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
                placeholder={isEs ? 'Ej. NOS CASAMOS / MIS XV AÑOS' : 'e.g. WE ARE GETTING MARRIED'}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Titular principal' : 'Headline'}
              </label>
              <input
                type="text"
                value={hero.headline ?? ''}
                onChange={(e) => setHero({ ...hero, headline: e.target.value })}
                placeholder="Elena & Mateo"
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Subtítulo (fecha y ciudad)' : 'Subheadline'}
              </label>
              <input
                type="text"
                value={hero.subheadline ?? ''}
                onChange={(e) => setHero({ ...hero, subheadline: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Texto del botón (CTA)' : 'CTA label'}
              </label>
              <input
                type="text"
                value={hero.ctaLabel ?? ''}
                onChange={(e) => setHero({ ...hero, ctaLabel: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Código de vuelo / evento (Tema Viajes)' : 'Flight / Event code (Travel theme)'}
              </label>
              <input
                type="text"
                value={hero.eventCode ?? ''}
                onChange={(e) => setHero({ ...hero, eventCode: e.target.value })}
                placeholder="VA-2027"
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Origen (Tema Viajes)' : 'Origin (Travel theme)'}
              </label>
              <input
                type="text"
                value={hero.originLabel ?? ''}
                onChange={(e) => setHero({ ...hero, originLabel: e.target.value })}
                placeholder="CDMX"
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Destino (Tema Viajes)' : 'Destination (Travel theme)'}
              </label>
              <input
                type="text"
                value={hero.destinationLabel ?? ''}
                onChange={(e) => setHero({ ...hero, destinationLabel: e.target.value })}
                placeholder="OAXACA, MÉXICO"
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            </div>
          </div>
        )}

        {/* HOSTS */}
        {activeTab === 'hosts' && (
          <div className="space-y-3">
            <PhotoUploader
              label={
                isEs
                  ? 'Foto editorial de pareja / festejada'
                  : 'Editorial couple / honoree portrait photo'
              }
              value={hosts.couplePhotoUrl}
              onChange={(url) => setHosts({ ...hosts, couplePhotoUrl: url })}
            />
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Título de sección' : 'Section title'}
              </label>
              <input
                type="text"
                value={hosts.sectionTitle ?? ''}
                onChange={(e) => setHosts({ ...hosts, sectionTitle: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Historia / Mensaje de bienvenida' : 'Story / Welcome message'}
              </label>
              <textarea
                rows={3}
                value={hosts.story ?? ''}
                onChange={(e) => setHosts({ ...hosts, story: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Código de vestimenta' : 'Dress code'}
              </label>
              <input
                type="text"
                value={hosts.dressCode ?? ''}
                onChange={(e) => setHosts({ ...hosts, dressCode: e.target.value })}
                placeholder={isEs ? 'Ej. Formal / Etiqueta Rigurosa' : 'e.g. Formal / Black Tie'}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>
        )}

        {/* COUNTDOWN */}
        {activeTab === 'countdown' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Etiqueta del contador' : 'Countdown label'}
              </label>
              <input
                type="text"
                value={countdown.label ?? ''}
                onChange={(e) => setCountdown({ ...countdown, label: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Mensaje al llegar el día' : 'Finished message'}
              </label>
              <input
                type="text"
                value={countdown.finishedMessage ?? ''}
                onChange={(e) => setCountdown({ ...countdown, finishedMessage: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>
        )}

        {/* GALLERY */}
        {activeTab === 'gallery' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {isEs ? 'Subtítulo de la sesión fotográfica' : 'Photo session subtitle'}
                </label>
                <input
                  type="text"
                  value={gallery.subtitle ?? ''}
                  onChange={(e) => setGallery({ ...gallery, subtitle: e.target.value })}
                  placeholder={isEs ? 'Momentos capturados en nuestra sesión...' : 'Moments from our photo session...'}
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  {isEs ? 'Estilo de galería' : 'Gallery layout'}
                </label>
                <select
                  value={gallery.layout ?? 'editorial'}
                  onChange={(e) =>
                    setGallery({
                      ...gallery,
                      layout: e.target.value as 'editorial' | 'masonry' | 'carousel',
                    })
                  }
                  className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                >
                  <option value="editorial">{isEs ? 'Editorial (destacada + retratos)' : 'Editorial'}</option>
                  <option value="masonry">{isEs ? 'Mosaico 2 columnas' : '2-Column Masonry'}</option>
                  <option value="carousel">{isEs ? 'Carrusel' : 'Carousel'}</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase text-slate-600">
                {isEs ? `Fotos de la galería (${(gallery.photos ?? []).length}/20)` : `Gallery photos (${(gallery.photos ?? []).length}/20)`}
              </p>
              <button
                type="button"
                onClick={() =>
                  setGallery({
                    ...gallery,
                    photos: [
                      ...(gallery.photos ?? []),
                      { id: `ph-${Date.now()}`, url: '', caption: '', aspect: 'portrait' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {isEs ? 'Agregar foto' : 'Add photo'}
              </button>
            </div>

            <div className="space-y-3">
              {(gallery.photos ?? []).map((photo, idx) => (
                <div key={photo.id || idx} className="space-y-2 rounded-xl border border-slate-200 p-3">
                  <PhotoUploader
                    label={isEs ? `Foto #${idx + 1}` : `Photo #${idx + 1}`}
                    value={photo.url}
                    onChange={(url) =>
                      setGallery({
                        ...gallery,
                        photos: gallery.photos.map((p, i) => (i === idx ? { ...p, url } : p)),
                      })
                    }
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={isEs ? 'Pie de foto (opcional)' : 'Caption (optional)'}
                      value={photo.caption ?? ''}
                      onChange={(e) =>
                        setGallery({
                          ...gallery,
                          photos: gallery.photos.map((p, i) =>
                            i === idx ? { ...p, caption: e.target.value } : p
                          ),
                        })
                      }
                      className="min-h-9 flex-1 rounded-lg border border-slate-300 px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGallery({
                          ...gallery,
                          photos: gallery.photos.filter((_, i) => i !== idx),
                        })
                      }
                      className="inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 px-2.5 text-red-600 hover:bg-red-50"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ITINERARY */}
        {activeTab === 'itinerary' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase text-slate-600">
                {isEs ? 'Momentos del itinerario' : 'Schedule items'}
              </p>
              <button
                type="button"
                onClick={() =>
                  setItinerary({
                    ...itinerary,
                    items: [
                      ...(itinerary.items ?? []),
                      {
                        id: `it-${Date.now()}`,
                        time: '18:00',
                        title: '',
                        venueName: '',
                        address: '',
                        mapsUrl: '',
                        statusLabel: 'A TIEMPO',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {isEs ? 'Agregar momento' : 'Add item'}
              </button>
            </div>

            {(itinerary.items ?? []).map((item, idx) => (
              <div key={item.id || idx} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder={isEs ? 'Hora (ej. 16:30)' : 'Time (e.g. 16:30)'}
                  value={item.time ?? ''}
                  onChange={(e) =>
                    setItinerary({
                      ...itinerary,
                      items: itinerary.items.map((it, i) =>
                        i === idx ? { ...it, time: e.target.value } : it
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={isEs ? 'Título (ej. Ceremonia)' : 'Title (e.g. Ceremony)'}
                    value={item.title ?? ''}
                    onChange={(e) =>
                      setItinerary({
                        ...itinerary,
                        items: itinerary.items.map((it, i) =>
                          i === idx ? { ...it, title: e.target.value } : it
                        ),
                      })
                    }
                    className="min-h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setItinerary({
                        ...itinerary,
                        items: itinerary.items.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 px-2.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder={isEs ? 'Lugar / Sede' : 'Venue name'}
                  value={item.venueName ?? ''}
                  onChange={(e) =>
                    setItinerary({
                      ...itinerary,
                      items: itinerary.items.map((it, i) =>
                        i === idx ? { ...it, venueName: e.target.value } : it
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="url"
                  placeholder="https://maps.google.com/..."
                  value={item.mapsUrl ?? ''}
                  onChange={(e) =>
                    setItinerary({
                      ...itinerary,
                      items: itinerary.items.map((it, i) =>
                        i === idx ? { ...it, mapsUrl: e.target.value } : it
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            ))}
          </div>
        )}

        {/* RSVP */}
        {activeTab === 'rsvp' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Título del formulario RSVP' : 'RSVP prompt title'}
              </label>
              <input
                type="text"
                value={rsvp.promptTitle ?? ''}
                onChange={(e) => setRsvp({ ...rsvp, promptTitle: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder={isEs ? 'Botón confirmar' : 'Accept button'}
                value={rsvp.acceptLabel ?? ''}
                onChange={(e) => setRsvp({ ...rsvp, acceptLabel: e.target.value })}
                className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
              />
              <input
                type="text"
                placeholder={isEs ? 'Botón rechazar' : 'Decline button'}
                value={rsvp.declineLabel ?? ''}
                onChange={(e) => setRsvp({ ...rsvp, declineLabel: e.target.value })}
                className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={rsvp.allowDietaryNotes !== false}
                  onChange={(e) => setRsvp({ ...rsvp, allowDietaryNotes: e.target.checked })}
                />
                {isEs ? 'Pedir restricciones alimentarias' : 'Allow dietary notes'}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={rsvp.generateQrPass !== false}
                  onChange={(e) => setRsvp({ ...rsvp, generateQrPass: e.target.checked })}
                />
                {isEs ? 'Generar pase QR al confirmar' : 'Generate QR pass on confirm'}
              </label>
            </div>
          </div>
        )}

        {/* GIFTS */}
        {activeTab === 'gifts' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Mensaje introductorio' : 'Introductory note'}
              </label>
              <textarea
                rows={2}
                value={gifts.introText ?? ''}
                onChange={(e) => setGifts({ ...gifts, introText: e.target.value })}
                placeholder={isEs ? 'Tu presencia es nuestro mejor regalo...' : 'Your presence is our greatest gift...'}
                className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase text-slate-600">
                {isEs ? 'Mesas de regalos / Cuentas bancarias' : 'Gift registries / Bank accounts'}
              </p>
              <button
                type="button"
                onClick={() =>
                  setGifts({
                    ...gifts,
                    registries: [
                      ...(gifts.registries ?? []),
                      { id: `reg-${Date.now()}`, label: '', url: '', bankName: '', bankClabe: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {isEs ? 'Agregar mesa de regalos' : 'Add registry'}
              </button>
            </div>

            {(gifts.registries ?? []).map((reg, idx) => (
              <div key={reg.id || idx} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder={isEs ? 'Nombre (ej. Liverpool, Amazon, Luna de Miel)' : 'Label (e.g. Amazon, Honeymoon Fund)'}
                  value={reg.label ?? ''}
                  onChange={(e) =>
                    setGifts({
                      ...gifts,
                      registries: gifts.registries.map((r, i) =>
                        i === idx ? { ...r, label: e.target.value } : r
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://..."
                    value={reg.url ?? ''}
                    onChange={(e) =>
                      setGifts({
                        ...gifts,
                        registries: gifts.registries.map((r, i) =>
                          i === idx ? { ...r, url: e.target.value } : r
                        ),
                      })
                    }
                    className="min-h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGifts({
                        ...gifts,
                        registries: gifts.registries.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 px-2.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder={isEs ? 'Banco (opcional)' : 'Bank name (optional)'}
                  value={reg.bankName ?? ''}
                  onChange={(e) =>
                    setGifts({
                      ...gifts,
                      registries: gifts.registries.map((r, i) =>
                        i === idx ? { ...r, bankName: e.target.value } : r
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder={isEs ? 'CLABE / Cuenta (opcional)' : 'CLABE / Account (optional)'}
                  value={reg.bankClabe ?? ''}
                  onChange={(e) =>
                    setGifts({
                      ...gifts,
                      registries: gifts.registries.map((r, i) =>
                        i === idx ? { ...r, bankClabe: e.target.value } : r
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            ))}
          </div>
        )}

        {/* MUSIC */}
        {activeTab === 'music' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Pregunta para los invitados' : 'Prompt for guests'}
              </label>
              <input
                type="text"
                value={music.promptText ?? ''}
                onChange={(e) => setMusic({ ...music, promptText: e.target.value })}
                placeholder={isEs ? '¿Qué canción no puede faltar en la pista?' : 'Which song must be played?'}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Máximo de canciones por invitado (1-5)' : 'Max songs per guest (1-5)'}
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={music.maxSuggestionsPerGuest ?? 2}
                onChange={(e) =>
                  setMusic({ ...music, maxSuggestionsPerGuest: Number(e.target.value) })
                }
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>
        )}

        {/* GUESTBOOK */}
        {activeTab === 'guestbook' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'Mensaje de invitación a firmar' : 'Guestbook prompt'}
              </label>
              <input
                type="text"
                value={guestbook.promptText ?? ''}
                onChange={(e) => setGuestbook({ ...guestbook, promptText: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(guestbook.allowVoiceNotes)}
                  onChange={(e) =>
                    setGuestbook({ ...guestbook, allowVoiceNotes: e.target.checked })
                  }
                />
                {isEs ? 'Permitir notas de voz (audio)' : 'Allow voice notes'}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={guestbook.requireModeration !== false}
                  onChange={(e) =>
                    setGuestbook({ ...guestbook, requireModeration: e.target.checked })
                  }
                />
                {isEs ? 'Requerir moderación antes de mostrar' : 'Require moderation before publishing'}
              </label>
            </div>
          </div>
        )}

        {/* HOTELS */}
        {activeTab === 'hotels' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                {isEs ? 'URL de Guía de Viaje (opcional)' : 'Travel Guide URL (optional)'}
              </label>
              <input
                type="url"
                value={hotels.travelGuideUrl ?? ''}
                onChange={(e) => setHotels({ ...hotels, travelGuideUrl: e.target.value })}
                placeholder="https://..."
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase text-slate-600">
                {isEs ? 'Hoteles recomendados' : 'Recommended hotels'}
              </p>
              <button
                type="button"
                onClick={() =>
                  setHotels({
                    ...hotels,
                    hotels: [
                      ...(hotels.hotels ?? []),
                      {
                        id: `ht-${Date.now()}`,
                        name: '',
                        promoCode: '',
                        distanceNote: '',
                        bookingUrl: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {isEs ? 'Agregar hotel' : 'Add hotel'}
              </button>
            </div>

            {(hotels.hotels ?? []).map((hotel, idx) => (
              <div key={hotel.id || idx} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder={isEs ? 'Nombre del hotel' : 'Hotel name'}
                  value={hotel.name ?? ''}
                  onChange={(e) =>
                    setHotels({
                      ...hotels,
                      hotels: hotels.hotels.map((h, i) =>
                        i === idx ? { ...h, name: e.target.value } : h
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={isEs ? 'Código preferencial (opcional)' : 'Promo code (optional)'}
                    value={hotel.promoCode ?? ''}
                    onChange={(e) =>
                      setHotels({
                        ...hotels,
                        hotels: hotels.hotels.map((h, i) =>
                          i === idx ? { ...h, promoCode: e.target.value } : h
                        ),
                      })
                    }
                    className="min-h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setHotels({
                        ...hotels,
                        hotels: hotels.hotels.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 px-2.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder={isEs ? 'Nota / distancia (ej. A 5 min de la sede)' : 'Distance note'}
                  value={hotel.distanceNote ?? ''}
                  onChange={(e) =>
                    setHotels({
                      ...hotels,
                      hotels: hotels.hotels.map((h, i) =>
                        i === idx ? { ...h, distanceNote: e.target.value } : h
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="url"
                  placeholder={isEs ? 'URL de reserva (https://...)' : 'Booking URL (https://...)'}
                  value={hotel.bookingUrl ?? ''}
                  onChange={(e) =>
                    setHotels({
                      ...hotels,
                      hotels: hotels.hotels.map((h, i) =>
                        i === idx ? { ...h, bookingUrl: e.target.value } : h
                      ),
                    })
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            ))}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving
              ? isEs
                ? 'Guardando...'
                : 'Saving...'
              : isEs
                ? 'Guardar cambios de esta sección'
                : 'Save section changes'}
          </button>
        </div>
      </form>
    </section>
  );
}
