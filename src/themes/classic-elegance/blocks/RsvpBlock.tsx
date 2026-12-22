'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function ClassicRsvpBlock({ title, data, runtime }: BlockPropsMap['rsvp']) {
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
  const [passes, setPasses] = useState<number>(guest?.confirmedPasses || guest?.maxPasses || 1);
  const [dietaryNotes, setDietaryNotes] = useState<string>(guest?.dietaryNotes ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function toggleMember(member: string) {
    setSelectedMembers((prev) => {
      if (prev.includes(member)) {
        const next = prev.filter((m) => m !== member);
        setPasses(Math.max(1, next.length));
        return next;
      }
      if (guest && prev.length >= guest.maxPasses) return prev;
      const next = [...prev, member];
      setPasses(next.length);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!guest) return;
    setSubmitting(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const confirmedPasses =
        status === 'declined'
          ? 0
          : data.allowIndividualGuestSelection && guest.partyMembers.length > 0
            ? Math.max(1, selectedMembers.length)
            : passes;

      const result = await runtime.actions.submitRsvp({
        slug: runtime.event.slug,
        guestToken: guest.token,
        status,
        confirmedPasses,
        attendingMembers: status === 'declined' ? [] : selectedMembers,
        dietaryNotes: dietaryNotes.trim() || undefined,
      });

      setFeedback(
        result.status === 'confirmed'
          ? `${t.invitation.rsvpConfirmedFeedback} ${result.confirmedPasses} ${
              result.confirmedPasses === 1 ? t.invitation.seatSingular : t.invitation.seatPlural
            }.`
          : t.invitation.rsvpDeclinedFeedback
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit RSVP.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="block-rsvp"
      className="mt-6 rounded-[var(--radius)] border px-6 py-8"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <p
        className="text-center text-[11px] font-medium uppercase tracking-[0.26em]"
        style={{ color: 'var(--accent)' }}
      >
        R.S.V.P.
      </p>
      <h2
        className="mt-2 text-center text-3xl font-normal"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {data.promptTitle || title}
      </h2>

      {!guest ? (
        <p className="mt-4 text-center text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {t.invitation.rsvpOpenFromWhatsApp}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div
            className="rounded-[var(--radius)] border px-4 py-3 text-center text-xs"
            style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
          >
            <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
              {guest.name}
            </p>
            <p className="mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {t.invitation.rsvpReservedPasses}: {guest.maxPasses}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              onClick={() => setStatus('confirmed')}
              className="min-h-11 rounded-full border px-3 text-xs font-medium uppercase tracking-wider"
              style={{
                backgroundColor: status === 'confirmed' ? 'var(--accent)' : 'transparent',
                color: status === 'confirmed' ? '#ffffff' : 'var(--text-primary)',
                borderColor: 'var(--accent)',
              }}
            >
              {data.acceptLabel || t.invitation.rsvpAccept}
            </motion.button>
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              onClick={() => setStatus('declined')}
              className="min-h-11 rounded-full border px-3 text-xs font-medium uppercase tracking-wider"
              style={{
                backgroundColor: status === 'declined' ? 'var(--text-primary)' : 'transparent',
                color: status === 'declined' ? '#ffffff' : 'var(--text-primary)',
                borderColor: 'var(--border)',
              }}
            >
              {data.declineLabel || t.invitation.rsvpDecline}
            </motion.button>
          </div>

          {status === 'confirmed' &&
            data.allowIndividualGuestSelection !== false &&
            guest.partyMembers.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t.invitation.rsvpSelectGuests}
                </legend>
                {guest.partyMembers.map((member) => {
                  const checked = selectedMembers.includes(member);
                  return (
                    <label
                      key={member}
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius)] border px-3.5 text-sm"
                      style={{
                        borderColor: checked ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: checked ? 'var(--surface-elevated)' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMember(member)}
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
              <label
                htmlFor="ce-dietary"
                className="block text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.invitation.rsvpDietaryLabel}
              </label>
              <input
                id="ce-dietary"
                type="text"
                value={dietaryNotes}
                onChange={(e) => setDietaryNotes(e.target.value)}
                placeholder={t.invitation.rsvpDietaryPlaceholder}
                className="mt-1.5 min-h-11 w-full rounded-[var(--radius)] border px-3.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  borderColor: 'var(--border)',
                }}
              />
            </div>
          )}

          <motion.button
            type="submit"
            disabled={submitting}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            className="min-h-11 w-full rounded-full text-xs font-medium uppercase tracking-[0.2em] text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {submitting ? t.common.saving : t.invitation.rsvpSubmit}
          </motion.button>

          {feedback && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-[var(--radius)] border p-3.5 text-xs"
              style={{
                borderColor: 'var(--accent-secondary)',
                color: 'var(--accent-secondary)',
                backgroundColor: 'var(--surface-elevated)',
              }}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
          {errorMsg && (
            <p role="alert" className="text-center text-xs text-red-700">
              {errorMsg}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
