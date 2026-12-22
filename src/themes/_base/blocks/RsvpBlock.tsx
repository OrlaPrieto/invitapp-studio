'use client';

import { useState } from 'react';
import type { BlockPropsMap } from '@/themes/types';

export function BaseRsvpBlock({ title, data, runtime }: BlockPropsMap['rsvp']) {
  const guest = runtime.guest;
  const [status, setStatus] = useState<'confirmed' | 'declined'>(
    guest?.rsvpStatus === 'declined' ? 'declined' : 'confirmed'
  );
  const [passes, setPasses] = useState<number>(guest?.confirmedPasses || guest?.maxPasses || 1);
  const [dietaryNotes, setDietaryNotes] = useState<string>(guest?.dietaryNotes ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!guest) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await runtime.actions.submitRsvp({
        slug: runtime.event.slug,
        guestToken: guest.token,
        status,
        confirmedPasses: status === 'declined' ? 0 : passes,
        attendingMembers: status === 'declined' ? [] : guest.partyMembers.slice(0, passes),
        dietaryNotes: dietaryNotes.trim() || undefined,
      });
      setFeedback(
        result.status === 'confirmed'
          ? `¡Confirmación guardada para ${result.confirmedPasses} pase(s)!`
          : 'Gracias por avisarnos. Tu respuesta fue registrada.'
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'No se pudo registrar tu confirmación.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="block-rsvp"
      className="mt-8 rounded-[var(--radius)] border p-6"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <h2 className="text-center text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
        {data.promptTitle || title}
      </h2>

      {!guest ? (
        <p className="mt-4 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Abre tu enlace personal enviado por WhatsApp para confirmar tu asistencia.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            <strong>{guest.name}</strong> · {guest.maxPasses} pase(s) reservado(s)
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStatus('confirmed')}
              className="min-h-11 rounded-full border px-3 text-sm font-medium"
              style={{
                backgroundColor: status === 'confirmed' ? 'var(--accent)' : 'transparent',
                color: status === 'confirmed' ? '#ffffff' : 'var(--text-primary)',
                borderColor: 'var(--accent)',
              }}
            >
              {data.acceptLabel || 'Confirmar'}
            </button>
            <button
              type="button"
              onClick={() => setStatus('declined')}
              className="min-h-11 rounded-full border px-3 text-sm font-medium"
              style={{
                backgroundColor: status === 'declined' ? 'var(--text-primary)' : 'transparent',
                color: status === 'declined' ? '#ffffff' : 'var(--text-primary)',
                borderColor: 'var(--border)',
              }}
            >
              {data.declineLabel || 'No podré asistir'}
            </button>
          </div>

          {status === 'confirmed' && (
            <div>
              <label className="block text-xs font-medium" htmlFor="rsvp-passes">
                Número de asistentes
              </label>
              <select
                id="rsvp-passes"
                value={passes}
                onChange={(e) => setPasses(Number(e.target.value))}
                className="mt-1 min-h-11 w-full rounded-[var(--radius)] border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
              >
                {Array.from({ length: guest.maxPasses }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'persona' : 'personas'}
                  </option>
                ))}
              </select>
            </div>
          )}

          {data.allowDietaryNotes !== false && status === 'confirmed' && (
            <div>
              <label className="block text-xs font-medium" htmlFor="rsvp-diet">
                Restricciones alimentarias o mensaje
              </label>
              <input
                id="rsvp-diet"
                type="text"
                value={dietaryNotes}
                onChange={(e) => setDietaryNotes(e.target.value)}
                placeholder="Ej. Vegetariano, alergia a nueces..."
                className="mt-1 min-h-11 w-full rounded-[var(--radius)] border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 w-full rounded-full text-sm font-medium text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {submitting ? 'Enviando...' : 'Guardar respuesta'}
          </button>

          {feedback && (
            <p className="text-center text-xs font-medium" style={{ color: 'var(--accent-secondary)' }}>
              {feedback}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
