'use client';

import { useState } from 'react';
import { Music2 } from 'lucide-react';
import type { BlockPropsMap } from '@/themes/types';

export function BaseMusicBlock({ title, data, runtime }: BlockPropsMap['music']) {
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!runtime.guest) return;
    setSending(true);
    setFeedback(null);
    try {
      await runtime.actions.suggestSong({ title: songTitle, artist });
      setSongTitle('');
      setArtist('');
      setFeedback('Thank you! Your song was sent to the DJ.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not submit your song.');
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      id="block-music"
      className="mt-6 rounded-[var(--radius)] border px-6 py-8"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex flex-col items-center text-center">
        <Music2 className="h-5 w-5" style={{ color: 'var(--accent)' }} />
        <h2 className="mt-2 text-2xl font-normal" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h2>
        {data.promptText && (
          <p className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            {data.promptText}
          </p>
        )}
      </div>

      {!runtime.guest ? (
        <p className="mt-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          Open your personalized invitation link to suggest songs.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="text"
            required
            value={songTitle}
            onChange={(e) => setSongTitle(e.target.value)}
            placeholder="Song title"
            className="min-h-11 w-full rounded-[var(--radius)] border px-3.5 text-sm"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
          />
          <input
            type="text"
            required
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Artist or band"
            className="min-h-11 w-full rounded-[var(--radius)] border px-3.5 text-sm"
            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)' }}
          />
          <button
            type="submit"
            disabled={sending}
            className="min-h-11 w-full rounded-full text-xs font-medium uppercase tracking-[0.18em] text-white disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {sending ? 'Sending...' : 'Suggest song'}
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
