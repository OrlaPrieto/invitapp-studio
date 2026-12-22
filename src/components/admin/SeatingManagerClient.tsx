'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { EventRecord, GuestRecord } from '@/engine/services/event.service';

interface SeatingManagerClientProps {
  event: EventRecord;
  initialGuests: GuestRecord[];
}

export function SeatingManagerClient({ event, initialGuests }: SeatingManagerClientProps) {
  const { t } = useI18n();
  const [guests, setGuests] = useState<GuestRecord[]>(initialGuests);
  const [draftTables, setDraftTables] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialGuests.map((g) => [g.id, g.tableName ?? '']))
  );
  const [savingId, setSavingId] = useState<string | null>(null);

  async function saveTable(guestId: string) {
    setSavingId(guestId);
    try {
      const res = await fetch(`/api/events/${event.id}/guests/${guestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableName: draftTables[guestId] ?? '' }),
      });
      const data = (await res.json()) as { guest?: GuestRecord };
      if (res.ok && data.guest) {
        setGuests((prev) => prev.map((g) => (g.id === guestId ? data.guest! : g)));
      }
    } finally {
      setSavingId(null);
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
          {t.common.backToDashboard}
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          {t.admin.seatingTitle} · {event.title}
        </h1>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <th className="px-4 py-3 font-medium">{t.admin.colGuest}</th>
              <th className="px-4 py-3 font-medium">{t.admin.colPasses}</th>
              <th className="px-4 py-3 font-medium">{t.admin.colAssignedTable}</th>
              <th className="px-4 py-3 font-medium">{t.admin.colAction}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guests.map((guest) => (
              <tr key={guest.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{guest.name}</td>
                <td className="px-4 py-3 text-slate-600">
                  {guest.confirmedPasses || guest.maxPasses}
                </td>
                <td className="px-4 py-3">
                  <input
                    type="text"
                    value={draftTables[guest.id] ?? ''}
                    onChange={(e) =>
                      setDraftTables((prev) => ({ ...prev, [guest.id]: e.target.value }))
                    }
                    placeholder={t.admin.tablePlaceholder}
                    className="min-h-9 w-full max-w-xs rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={savingId === guest.id}
                    onClick={() => saveTable(guest.id)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {t.common.save}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
