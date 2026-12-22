'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CalendarCheck,
  Download,
  ExternalLink,
  Monitor,
  Pencil,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { AVAILABLE_BLOCK_KEYS, type AvailableBlockKey } from '@/engine/schemas/block-keys';
import { BlockContentEditor, type EditorTab } from './BlockContentEditor';
import type { EventMetrics, EventRecord, GuestRecord } from '@/engine/services/event.service';
import { useI18n } from '@/engine/i18n/I18nProvider';
import { pickLocalized } from '@/engine/i18n/messages';
import type { ThemeManifest } from '@/themes/types';

interface EventDashboardClientProps {
  initialEvent: EventRecord;
  initialGuests: GuestRecord[];
  metrics: EventMetrics;
  manifests: ThemeManifest[];
}

export function EventDashboardClient({
  initialEvent,
  initialGuests,
  metrics,
  manifests,
}: EventDashboardClientProps) {
  const { locale, t } = useI18n();
  const [event, setEvent] = useState<EventRecord>(initialEvent);
  const [editorTab, setEditorTab] = useState<EditorTab>('general');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [simulateEventDay, setSimulateEventDay] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [publishIssues, setPublishIssues] = useState<Array<{ path: string; message: string }>>([]);

  const activeManifest = manifests.find((m) => m.id === event.theme.themeId) ?? manifests[0];

  function isBlockEnabled(key: AvailableBlockKey): boolean {
    const found = event.blocksOrder.find((b) => b.key === key);
    return found ? found.enabled : false;
  }

  async function savePatch(patch: Partial<EventRecord>, message = 'Draft changes saved.') {
    setSaving(true);
    setStatusMessage(null);
    setPublishIssues([]);
    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { event?: EventRecord; error?: string };
      if (!res.ok || !data.event) {
        setStatusMessage(data.error ?? 'Failed to save changes.');
        return;
      }
      setEvent(data.event);
      setPreviewKey((k) => k + 1);
      setStatusMessage(message);
    } finally {
      setSaving(false);
    }
  }

  function handleToggleBlock(key: AvailableBlockKey) {
    const exists = event.blocksOrder.some((b) => b.key === key);
    const nextOrder = exists
      ? event.blocksOrder.map((b) => (b.key === key ? { ...b, enabled: !b.enabled } : b))
      : [...event.blocksOrder, { key, enabled: true, order: event.blocksOrder.length }];
    void savePatch({ blocksOrder: nextOrder });
  }

  function handleColorChange(
    token: '--bg-primary' | '--surface' | '--accent' | '--accent-secondary' | '--text-primary',
    value: string
  ) {
    const nextTheme = {
      ...event.theme,
      colorOverrides: {
        ...event.theme.colorOverrides,
        [token]: value,
      },
    };
    void savePatch({ theme: nextTheme });
  }

  function handleFontPresetChange(fontPresetId: string) {
    void savePatch({
      theme: {
        ...event.theme,
        fontPresetId,
      },
    });
  }

  async function handlePublish() {
    setPublishing(true);
    setStatusMessage(null);
    setPublishIssues([]);
    try {
      const res = await fetch(`/api/events/${event.id}/publish`, { method: 'POST' });
      const data = (await res.json()) as {
        event?: EventRecord;
        error?: string;
        issues?: Array<{ path: string; message: string }>;
      };
      if (!res.ok || !data.event) {
        setStatusMessage(data.error ?? 'Could not publish event.');
        setPublishIssues(data.issues ?? []);
        return;
      }
      setEvent(data.event);
      setPreviewKey((k) => k + 1);
      setStatusMessage('Event published and live for guests.');
    } finally {
      setPublishing(false);
    }
  }

  const previewUrl = `/${event.slug}?preview=1${simulateEventDay ? '&eventDay=1' : ''}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-slate-900">
              {event.title || '(Untitled Event)'}
            </h1>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                event.status === 'active'
                  ? 'bg-emerald-50 text-emerald-700'
                  : event.status === 'archived'
                    ? 'bg-slate-200 text-slate-600'
                    : 'bg-amber-50 text-amber-700'
              }`}
            >
              {event.status === 'active' ? t.admin.activePublic : event.status.toUpperCase()}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            /{event.slug} ·{' '}
            {activeManifest ? pickLocalized(activeManifest.name, locale) : event.theme.themeId}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/${event.id}/guests`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Users className="h-3.5 w-3.5" />
            {t.admin.guests} ({metrics.totalGuests})
          </Link>
          <Link
            href={`/admin/${event.id}/guestbook`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.admin.guestbookMusic}
          </Link>
          <Link
            href={`/admin/${event.id}/seating`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.admin.seating}
          </Link>
          <Link
            href={`/admin/${event.id}/qr`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.admin.qrPasses}
          </Link>
          <Link
            href={`/admin/${event.id}/settings`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {t.admin.settings}
          </Link>
          <a
            href={`/api/events/${event.id}/export`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            {t.admin.exportCsv}
          </a>
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            {publishing
              ? t.admin.publishing
              : event.status === 'active'
                ? t.admin.validateUpdate
                : t.admin.publishEvent}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
          <p className="font-medium">{statusMessage}</p>
          {publishIssues.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-red-700">
              {publishIssues.map((issue, idx) => (
                <li key={idx}>
                  <code>{issue.path}</code>: {issue.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">{t.admin.kpiGuests}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{metrics.totalGuests}</p>
          <div className="mt-2 flex gap-2 text-xs">
            <span className="text-emerald-600">{metrics.confirmedGuests} {t.admin.kpiYes}</span>
            <span className="text-red-500">{metrics.declinedGuests} {t.admin.kpiNo}</span>
            <span className="text-amber-600">{metrics.pendingGuests} {t.admin.kpiPending}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">{t.admin.kpiQr}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {metrics.checkedInPasses} / {metrics.confirmedPasses}
          </p>
          <p className="mt-2 text-xs text-slate-500">{t.admin.kpiQrSub}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">{t.admin.kpiAssignedPasses}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{metrics.assignedPasses}</p>
          <p className="mt-2 text-xs text-slate-500">{t.admin.kpiAssignedSub}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">{t.admin.kpiConfirmedPasses}</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-700">{metrics.confirmedPasses}</p>
          <p className="mt-2 text-xs text-slate-500">
            / {metrics.assignedPasses} {t.admin.kpiConfirmedSub}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_430px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
                {t.admin.eventBuilder}
              </h2>
              {saving && <span className="text-xs text-slate-400">{t.common.saving}</span>}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {AVAILABLE_BLOCK_KEYS.map((key) => {
                const enabled = isBlockEnabled(key);
                const meta = activeManifest?.blockLabels[key];
                const blockTitle = meta ? pickLocalized(meta.title, locale) : key;
                const blockSubtitle = meta ? pickLocalized(meta.subtitle, locale) : '';
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{blockTitle}</p>
                      <p className="text-xs text-slate-500">{blockSubtitle}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditorTab(key);
                          document
                            .getElementById('block-content-editor')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Pencil className="h-3 w-3" />
                        {locale === 'es' ? 'Editar' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={blockTitle}
                        onClick={() => handleToggleBlock(key)}
                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                          enabled ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                            enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <BlockContentEditor
            event={event}
            activeTab={editorTab}
            onSelectTab={setEditorTab}
            manifest={activeManifest}
            saving={saving}
            onSavePatch={savePatch}
          />

          {activeManifest && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
                  {t.admin.themeStudio}: {pickLocalized(activeManifest.name, locale)}
                </h2>
                <select
                  aria-label="Select theme"
                  value={event.theme.themeId}
                  onChange={(e) =>
                    void savePatch(
                      {
                        theme: {
                          ...event.theme,
                          themeId: e.target.value,
                          colorOverrides: {},
                        },
                      },
                      `Tema actualizado: ${e.target.value}.`
                    )
                  }
                  className="min-h-9 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800"
                >
                  {manifests.map((m) => (
                    <option key={m.id} value={m.id}>
                      {pickLocalized(m.name, locale)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-600">{t.admin.colorPalette}</p>
                  <div className="mt-2 flex flex-wrap gap-2.5">
                    {activeManifest.editableColors.map((descriptor) => {
                      const currentValue =
                        event.theme.colorOverrides[descriptor.token] ?? descriptor.defaultValue;
                      return (
                        <label
                          key={descriptor.token}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        >
                          <input
                            type="color"
                            value={currentValue}
                            onChange={(e) => handleColorChange(descriptor.token, e.target.value)}
                            className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                          />
                          <span className="text-slate-700">
                            {pickLocalized(descriptor.label, locale)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="font-preset" className="block text-xs font-medium text-slate-600">
                    {t.admin.typography}
                  </label>
                  <select
                    id="font-preset"
                    value={event.theme.fontPresetId ?? activeManifest.fontPresets[0]?.id ?? ''}
                    onChange={(e) => handleFontPresetChange(e.target.value)}
                    className="mt-2 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {activeManifest.fontPresets.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
              {t.admin.recentRsvps}
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2 font-medium">{t.admin.colGuest}</th>
                    <th className="py-2 font-medium">{t.admin.colPasses}</th>
                    <th className="py-2 font-medium">{t.admin.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {initialGuests.slice(0, 6).map((guest) => (
                    <tr key={guest.id}>
                      <td className="py-2.5 font-medium text-slate-900">{guest.name}</td>
                      <td className="py-2.5 text-slate-600">
                        {guest.confirmedPasses} / {guest.maxPasses}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`text-xs font-medium ${
                            guest.rsvpStatus === 'confirmed'
                              ? 'text-emerald-600'
                              : guest.rsvpStatus === 'declined'
                                ? 'text-red-500'
                                : 'text-amber-600'
                          }`}
                        >
                          {guest.rsvpStatus === 'confirmed'
                            ? t.admin.statusConfirmed
                            : guest.rsvpStatus === 'declined'
                              ? t.admin.statusDeclined
                              : t.admin.statusPending}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
              {t.admin.livePreview}
            </h2>
            <button
              type="button"
              onClick={() => setSimulateEventDay((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                simulateEventDay
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {t.admin.eventDayToggle} {simulateEventDay ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="mt-4 flex justify-center">
            <div
              className={`overflow-hidden rounded-[2rem] border-4 border-slate-900 bg-white shadow-sm transition-all ${
                previewDevice === 'mobile' ? 'h-[640px] w-[340px]' : 'h-[640px] w-full'
              }`}
            >
              <iframe
                key={`${previewUrl}-${previewKey}`}
                src={previewUrl}
                title="Invitation live preview"
                className="h-full w-full border-0"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium ${
                previewDevice === 'mobile'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 text-slate-700'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              {t.admin.mobileMode}
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium ${
                previewDevice === 'desktop'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 text-slate-700'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              {t.admin.desktopMode}
            </button>
          </div>

          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {t.admin.openPreviewNewTab}
          </a>
        </aside>
      </div>
    </div>
  );
}
