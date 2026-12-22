'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, QrCode, ShieldAlert } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { EventMetrics, EventRecord, GuestRecord } from '@/engine/services/event.service';

interface QrScannerClientProps {
  event: EventRecord;
  initialGuests: GuestRecord[];
  initialMetrics: EventMetrics;
}

export function QrScannerClient({
  event,
  initialGuests,
  initialMetrics,
}: QrScannerClientProps) {
  const { t } = useI18n();
  const [qrInput, setQrInput] = useState('');
  const [guests, setGuests] = useState<GuestRecord[]>(initialGuests);
  const [checkedInPasses, setCheckedInPasses] = useState(initialMetrics.checkedInPasses);
  const [verifying, setVerifying] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!qrInput.trim()) return;
    setVerifying(true);
    setResultMsg(null);
    try {
      const res = await fetch('/api/qr/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrToken: qrInput.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        guest?: GuestRecord;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.guest) {
        setResultMsg({ ok: false, text: data.error ?? 'Invalid QR pass.' });
        return;
      }

      const verifiedGuest = data.guest;
      setGuests((prev) => prev.map((g) => (g.id === verifiedGuest.id ? verifiedGuest : g)));
      setCheckedInPasses((prev) => prev + verifiedGuest.confirmedPasses);
      setResultMsg({
        ok: true,
        text: `Access granted: ${verifiedGuest.name} (${verifiedGuest.confirmedPasses} passes${
          verifiedGuest.tableName ? ` · Table ${verifiedGuest.tableName}` : ''
        }).`,
      });
      setQrInput('');
    } finally {
      setVerifying(false);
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
          {t.admin.qrTitle} · {event.title}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {t.admin.qrScannedLabel} <strong>{checkedInPasses}</strong> /{' '}
          {initialMetrics.confirmedPasses}
        </p>
      </div>

      <form
        onSubmit={handleVerify}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <label
          htmlFor="qr-token-input"
          className="flex items-center gap-2 text-sm font-semibold text-slate-800"
        >
          <QrCode className="h-4 w-4 text-indigo-600" />
          {t.admin.qrInputLabel}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="qr-token-input"
            type="text"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="v1.evt-......."
            className="min-h-11 flex-1 rounded-lg border border-slate-300 px-3 font-mono text-sm"
          />
          <button
            type="submit"
            disabled={verifying}
            className="min-h-11 rounded-lg bg-slate-900 px-6 text-xs font-semibold uppercase tracking-wider text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {verifying ? t.admin.qrVerifying : t.admin.qrVerifyBtn}
          </button>
        </div>

        {resultMsg && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-medium ${
              resultMsg.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {resultMsg.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0" />
            )}
            <span>{resultMsg.text}</span>
          </div>
        )}
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
          {t.admin.qrStatusTitle}
        </h2>
        <div className="mt-3 divide-y divide-slate-100">
          {guests
            .filter((g) => g.rsvpStatus === 'confirmed')
            .map((guest) => (
              <div key={guest.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{guest.name}</p>
                  <p className="text-xs text-slate-500">
                    {guest.confirmedPasses} pass(es)
                    {guest.tableName ? ` · Table ${guest.tableName}` : ''}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    guest.checkedInAt
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {guest.checkedInAt ? t.admin.checkedIn : t.admin.statusPending}
                </span>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
