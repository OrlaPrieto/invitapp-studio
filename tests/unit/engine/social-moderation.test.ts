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

describe('Guestbook moderation and song suggestions', () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    resetSocialStoreForTests();
  });

  it('keeps new guestbook entries hidden by default until approved by admin', async () => {
    const event = await getEventBySlug('valeria-and-alejandro');
    expect(event).not.toBeNull();

    const created = await submitGuestbookEntry({
      slug: 'valeria-and-alejandro',
      guestToken: 'travel-martinez',
      author: 'Martinez Family',
      message: 'Wishing you an unforgettable journey together!',
    });

    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.pendingModeration).toBe(true);
    expect(created.entry.approved).toBe(false);

    const publicBefore = await listApprovedGuestbookEntries(event!.id);
    expect(publicBefore).toHaveLength(0);

    await moderateGuestbookEntry(event!.id, created.entry.id, true);
    const publicAfter = await listApprovedGuestbookEntries(event!.id);
    expect(publicAfter).toHaveLength(1);
    expect(publicAfter[0]?.author).toBe('Martinez Family');
  });

  it('records DJ song suggestions and enforces the per-guest maximum limit', async () => {
    const event = await getEventBySlug('valeria-and-alejandro');
    expect(event).not.toBeNull();

    const first = await submitSongSuggestion({
      slug: 'valeria-and-alejandro',
      guestToken: 'travel-martinez',
      title: 'September',
      artist: 'Earth, Wind & Fire',
    });
    const second = await submitSongSuggestion({
      slug: 'valeria-and-alejandro',
      guestToken: 'travel-martinez',
      title: 'Dancing Queen',
      artist: 'ABBA',
    });
    const third = await submitSongSuggestion({
      slug: 'valeria-and-alejandro',
      guestToken: 'travel-martinez',
      title: 'Extra Song',
      artist: 'Artist',
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(third.ok).toBe(false);

    const songs = await listSongsByEvent(event!.id);
    expect(songs).toHaveLength(2);
  });
});
