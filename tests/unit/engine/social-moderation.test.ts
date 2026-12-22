import { beforeEach, describe, expect, it } from 'vitest';
import { getEventBySlug, resetMemoryStoreForTests } from '@/engine/services/event.service';
import {
  listApprovedGuestbookEntries,
  listSongsByEvent,
  moderateGuestbookEntry,
  resetSocialStoreForTests,
  submitGuestbookEntry,
  submitSongSuggestion,
} from '@/engine/services/social.service';

describe('Moderación de firmas y sugerencias musicales (Fase 2)', () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    resetSocialStoreForTests();
  });

  it('mantiene las firmas ocultas por defecto hasta que el administrador las aprueba', async () => {
    const event = await getEventBySlug('boda-valeria-y-alejandro');
    expect(event).not.toBeNull();

    const created = await submitGuestbookEntry({
      slug: 'boda-valeria-y-alejandro',
      guestToken: 'travel-martinez',
      author: 'Familia Martínez',
      message: '¡Les deseamos un viaje increíble juntos!',
    });

    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.pendingModeration).toBe(true);
    expect(created.entry.approved).toBe(false);

    // Antes de aprobar, la vista pública NO debe incluir la firma
    const publicBefore = await listApprovedGuestbookEntries(event!.id);
    expect(publicBefore).toHaveLength(0);

    // Tras aprobar en /admin, aparece en la vista pública
    await moderateGuestbookEntry(event!.id, created.entry.id, true);
    const publicAfter = await listApprovedGuestbookEntries(event!.id);
    expect(publicAfter).toHaveLength(1);
    expect(publicAfter[0]?.author).toBe('Familia Martínez');
  });

  it('registra sugerencias de canciones y respeta el límite máximo por invitado', async () => {
    const event = await getEventBySlug('boda-valeria-y-alejandro');
    expect(event).not.toBeNull();

    const first = await submitSongSuggestion({
      slug: 'boda-valeria-y-alejandro',
      guestToken: 'travel-martinez',
      title: 'Cielito Lindo',
      artist: 'Mariachi Vargas',
    });
    const second = await submitSongSuggestion({
      slug: 'boda-valeria-y-alejandro',
      guestToken: 'travel-martinez',
      title: 'La Bikina',
      artist: 'Luis Miguel',
    });
    const third = await submitSongSuggestion({
      slug: 'boda-valeria-y-alejandro',
      guestToken: 'travel-martinez',
      title: 'Canción Extra',
      artist: 'Artista',
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(third.ok).toBe(false);

    const songs = await listSongsByEvent(event!.id);
    expect(songs).toHaveLength(2);
  });
});
