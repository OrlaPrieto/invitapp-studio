'use client';

import { useState } from 'react';
import { MessageSquareHeart, Mic } from 'lucide-react';
import type { BlockPropsMap } from '@/themes/types';

export function BaseGuestbookBlock({ title, data, runtime }: BlockPropsMap['guestbook']) {
  const [author, setAuthor] = useState(runtime.guest?.name ?? '');
  const [message, setMessage] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!runtime.guest) return;
    setSending(true);
    setFeedback(null);
    try {
      let audioUrl: string | undefined;
      if (audioFile && data.allowVoiceNotes) {
        const uploaded = await runtime.actions.uploadVoiceNoteDirect(audioFile);
        audioUrl = uploaded.url;
      }

      const result = await runtime.actions.signGuestbook({ author, message, audioUrl });
      setMessage('');
      setAudioFile(null);
      setFeedback(
        result.pendingModeration
          ? '¡Mensaje recibido! Aparecerá aquí en cuanto sea aprobado.'
          : '¡Gracias por tu dedicatoria!'
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'No se pudo enviar tu mensaje.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      id="block-guestbook"
      className="mt-6 rounded-[var(--radius)] border px-6 py-8"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex flex-col items-center text-center">
        <MessageSquareHeart className="h-5 w-5" style={{ color: 'var(--accent)' }} />
        <h2 className="mt-2 text-2xl font-normal" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h2>
        {data.promptText && (
          <p className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            {data.promptText}
          </p>
        )}
      </div>

      {runtime.guest && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Tu nombre"
            className="min-h-11 w-full rounded-[var(--radius)] border px-3.5 text-sm"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
          />
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Escribe tus mejores deseos..."
            className="w-full rounded-[var(--radius)] border p-3.5 text-sm"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
          />
          {data.allowVoiceNotes && (
            <label
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius)] border border-dashed px-3.5 text-xs"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            >
              <Mic className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              <span>{audioFile ? `Audio listo: ${audioFile.name}` : 'Adjuntar nota de voz (opcional)'}</span>
              <input
                type="file"
                accept="audio/*"
                className="sr-only"
                onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )}
          <button
            type="submit"
            disabled={sending}
            className="min-h-11 w-full rounded-full text-xs font-medium uppercase tracking-[0.18em] text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {sending ? 'Enviando...' : 'Dejar firma'}
          </button>
          {feedback && (
            <p className="text-center text-xs font-medium" style={{ color: 'var(--accent-secondary)' }}>
              {feedback}
            </p>
          )}
        </form>
      )}

      {runtime.guestbookEntries.length > 0 && (
        <div className="mt-6 space-y-3">
          {runtime.guestbookEntries.map((entry) => (
            <blockquote
              key={entry.id}
              className="rounded-[var(--radius)] border p-4 text-xs"
              style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
            >
              <p className="leading-relaxed">&ldquo;{entry.message}&rdquo;</p>
              {entry.audioUrl && (
                <audio controls src={entry.audioUrl} className="mt-2.5 h-8 w-full" />
              )}
              <footer className="mt-2 font-medium" style={{ color: 'var(--accent)' }}>
                — {entry.author}
              </footer>
            </blockquote>
          ))}
        </div>
      )}
    </section>
  );
}
