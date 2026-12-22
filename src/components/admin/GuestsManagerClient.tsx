'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, MessageCircle, Plus } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import { buildWhatsAppShareUrl } from '@/engine/services/csv.service';
import type { EventRecord, GuestRecord } from '@/engine/services/event.service';

interface GuestsManagerClientProps {
  event: EventRecord;
  initialGuests: GuestRecord[];
  baseUrl: string;
}

export function GuestsManagerClient({
  event,
  initialGuests,
  baseUrl,
}: GuestsManagerClientProps) {
  const { t } = useI18n();
  const [guests, setGuests] = useState<GuestRecord[]>(initialGuests);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [maxPasses, setMaxPasses] = useState(2);
  const [membersCsv, setMembersCsv] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleAddGuest(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const partyMembers = membersCsv
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);

      const res = await fetch(`/api/events/${event.id}/guests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: phone.trim() || undefined,
          maxPasses,
          partyMembers,
        }),
      });
      const data = (await res.json()) as { guest?: GuestRecord };
      if (res.ok && data.guest) {
        setGuests((prev) => [data.guest as GuestRecord, ...prev]);
        setName('');
        setPhone('');
        setMembersCsv('');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/admin/${event.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.common.backToDashboard}
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {t.admin.guestListTitle} · {event.title}
          </h1>
        </div>
        <a
          href={`/api/events/${event.id}/export`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800"
        >
          <Download className="h-3.5 w-3.5" />
          {t.admin.exportCsv}
        </a>
      </div>

      <form
        onSubmit={handleAddGuest}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5"
      >
        <input
          type="text"
          required
          placeholder={t.admin.guestNamePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
        />
        <input
          type="tel"
          placeholder={t.admin.whatsappPlaceholder}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
        />
        <input
          type="number"
          min={1}
          max={15}
          value={maxPasses}
          onChange={(e) => setMaxPasses(Number(e.target.value))}
          className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
        />
        <input
          type="text"
          placeholder={t.admin.membersPlaceholder}
          value={membersCsv}
          onChange={(e) => setMembersCsv(e.target.value)}
          className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {t.admin.addGuest}
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <th className="px-4 py-3 font-medium">{t.admin.colGuest}</th>
              <th className="px-4 py-3 font-medium">{t.admin.colPasses}</th>
              <th className="px-4 py-3 font-medium">{t.admin.colStatus}</th>
              <th className="px-4 py-3 font-medium">{t.admin.colShare}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guests.map((guest) => {
              const inviteUrl = `${baseUrl.replace(/\/$/, '')}/${event.slug}?guest=${encodeURIComponent(guest.token)}`;
              const whatsappUrl = buildWhatsAppShareUrl({
                phone: guest.phone,
                guestName: guest.name,
                eventTitle: event.title || event.slug,
                inviteUrl,
              });
              return (
                <tr key={guest.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{guest.name}</p>
                    <p className="text-xs text-slate-500">Token: {guest.token}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {guest.confirmedPasses} / {guest.maxPasses}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">{guest.rsvpStatus}</td>
                  <td className="px-4 py-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {t.admin.sendWhatsApp}
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
