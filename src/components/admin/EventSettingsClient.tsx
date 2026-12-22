'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, Webhook } from 'lucide-react';
import type { EventRecord } from '@/engine/services/event.service';

export function EventSettingsClient({ initialEvent }: { initialEvent: EventRecord }) {
  const [event, setEvent] = useState<EventRecord>(initialEvent);
  const [webhookEnabled, setWebhookEnabled] = useState(initialEvent.webhooks.enabled);
  const [webhookUrl, setWebhookUrl] = useState(initialEvent.webhooks.rsvpConfirmedUrl ?? '');
  const [secretHeader, setSecretHeader] = useState(
    initialEvent.webhooks.secretHeaderName || 'x-invitapp-signature'
  );
  const [status, setStatus] = useState(initialEvent.status);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          webhooks: {
            enabled: webhookEnabled,
            rsvpConfirmedUrl: webhookUrl.trim() || '',
            secretHeaderName: secretHeader.trim() || 'x-invitapp-signature',
          },
        }),
      });
      const data = (await res.json()) as { event?: EventRecord; error?: string };
      if (!res.ok || !data.event) {
        setFeedback(data.error ?? 'Failed to save settings.');
        return;
      }
      setEvent(data.event);
      setFeedback('Settings saved successfully.');
    } finally {
      setSaving(false);
    }
  }

  async function handleTestWebhook() {
    setTesting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/events/${event.id}/webhooks/test`, { method: 'POST' });
      const data = (await res.json()) as {
        delivered?: boolean;
        statusCode?: number;
        error?: string;
      };
      setFeedback(
        data.delivered
          ? `Webhook delivered successfully (HTTP ${data.statusCode ?? 200}).`
          : `Webhook test failed: ${data.error ?? 'no response'}`
      );
    } finally {
      setTesting(false);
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
          Back to dashboard
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Settings & Webhooks · {event.title}
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div>
          <label
            htmlFor="event-status"
            className="block text-xs font-semibold uppercase text-slate-600"
          >
            Event Status
          </label>
          <select
            id="event-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as EventRecord['status'])}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          >
            <option value="draft">Draft (visible only with admin session)</option>
            <option value="active">Active (public)</option>
            <option value="archived">Archived (never public · 404)</option>
          </select>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              n8n / WhatsApp Webhook on RSVP Confirmation
            </h2>
          </div>

          <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={webhookEnabled}
              onChange={(e) => setWebhookEnabled(e.target.checked)}
              className="h-4 w-4"
            />
            Enable automatic HMAC-SHA256 signed dispatch
          </label>

          <div className="mt-3 space-y-3">
            <input
              type="url"
              placeholder="https://your-instance.n8n.cloud/webhook/rsvp"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
            <input
              type="text"
              placeholder="Signature header (x-invitapp-signature)"
              value={secretHeader}
              onChange={(e) => setSecretHeader(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
        </div>

        {feedback && <p className="text-xs font-medium text-indigo-700">{feedback}</p>}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-lg bg-slate-900 px-5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          <button
            type="button"
            disabled={testing || !webhookUrl.trim()}
            onClick={handleTestWebhook}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {testing ? 'Sending test...' : 'Test Webhook'}
          </button>
        </div>
      </form>
    </div>
  );
}
