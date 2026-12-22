'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Plane } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function TravelRsvpBlock({ title, data, runtime }: BlockPropsMap['rsvp']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const guest = runtime.guest;
  const [status, setStatus] = useState<'confirmed' | 'declined'>(
    guest?.rsvpStatus === 'declined' ? 'declined' : 'confirmed'
  );
  const [selectedMembers, setSelectedMembers] = useState<string[]>(
    guest?.attendingMembers.length
      ? guest.attendingMembers
      : guest?.partyMembers.slice(0, guest.maxPasses) ?? []
  );
  const [dietaryNotes, setDietaryNotes] = useState<string>(guest?.dietaryNotes ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function togglePassenger(member: string) {
    setSelectedMembers((prev) => {
      if (prev.includes(member)) return prev.filter((m) => m !== member);
      if (guest && prev.length >= guest.maxPasses) return prev;
      return [...prev, member];
    });
  }

  async function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!guest) return;
    setSubmitting(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const confirmedPasses =
        status === 'declined'
          ? 0
          : Math.max(1, selectedMembers.length || guest.maxPasses);

      const res = await runtime.actions.submitRsvp({
        slug: runtime.event.slug,
        guestToken: guest.token,
        status,
        confirmedPasses,
        attendingMembers: status === 'declined' ? [] : selectedMembers,
        dietaryNotes: dietaryNotes.trim() || undefined,
      });

      setFeedback(
        res.status === 'confirmed'
          ? `${t.invitation.rsvpConfirmedFeedback} ${res.confirmedPasses} ${
              res.confirmedPasses === 1 ? t.invitation.seatSingular : t.invitation.seatPlural
            }.`
          : t.invitation.rsvpDeclinedFeedback
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not complete check-in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="block-rsvp"
      className="mt-6 rounded-[var(--radius)] border p-6"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
        <Plane className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
        <h2 className="text-sm font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
          {data.promptTitle || title || 'ONLINE CHECK-IN'}
        </h2>
      </div>

      {!guest ? (
        <p className="mt-4 text-xs" style={{ color: 'var(--text-muted)' }}>
          {t.invitation.rsvpOpenFromWhatsApp}
        </p>
      ) : (
        <form onSubmit={handleCheckIn} className="mt-4 space-y-4">
          <div className="rounded-xl p-3.5" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <p className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {t.invitation.rsvpReservedSeats}
            </p>
            <p className="mt-0.5 text-base font-bold">
              {guest.maxPasses}{' '}
              {guest.maxPasses === 1 ? t.invitation.seatSingular : t.invitation.seatPlural} ·{' '}
              {guest.name}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setStatus('confirmed')}
              className="min-h-11 rounded-lg border text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: status === 'confirmed' ? 'var(--accent)' : 'transparent',
                color: status === 'confirmed' ? '#ffffff' : 'var(--accent)',
                borderColor: 'var(--accent)',
              }}
            >
              {data.acceptLabel || t.invitation.rsvpCheckInAccept}
            </button>
            <button
              type="button"
              onClick={() => setStatus('declined')}
              className="min-h-11 rounded-lg border text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: status === 'declined' ? '#1c1c1c' : 'transparent',
                color: status === 'declined' ? '#ffffff' : 'var(--text-muted)',
                borderColor: 'var(--border)',
              }}
            >
              {data.declineLabel || t.invitation.rsvpCheckInDecline}
            </button>
          </div>

          {status === 'confirmed' && guest.partyMembers.length > 0 && (
            <fieldset className="space-y-2">
              <legend className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {t.invitation.rsvpConfirmedPassengers}
              </legend>
              {guest.partyMembers.map((member) => {
                const checked = selectedMembers.includes(member);
                return (
                  <label
                    key={member}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 text-sm"
                    style={{
                      borderColor: checked ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: checked ? 'var(--bg-primary)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePassenger(member)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>{member}</span>
                  </label>
                );
              })}
            </fieldset>
          )}

          {status === 'confirmed' && data.allowDietaryNotes !== false && (
            <div>
              <label htmlFor="tb-diet" className="block text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {t.invitation.rsvpMenuLabel}
              </label>
              <input
                id="tb-diet"
                type="text"
                value={dietaryNotes}
                onChange={(e) => setDietaryNotes(e.target.value)}
                placeholder={t.invitation.rsvpDietaryPlaceholder}
                className="mt-1 min-h-11 w-full rounded-lg border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
              />
            </div>
          )}

          <motion.button
            type="submit"
            disabled={submitting}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            className="min-h-11 w-full rounded-lg text-xs font-bold uppercase tracking-[0.18em] text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {submitting ? t.invitation.rsvpProcessing : t.invitation.rsvpCheckInSubmit}
          </motion.button>

          {feedback && (
            <p role="status" className="flex items-center gap-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {feedback}
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="text-xs text-red-600">
              {errorMsg}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
