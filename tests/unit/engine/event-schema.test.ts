import { describe, expect, it } from 'vitest';
import { EventDraftSchema, EventPublishSchema } from '@/engine/schemas/event.schema';

describe('EventDraftSchema vs EventPublishSchema', () => {
  it('allows saving incomplete drafts with empty strings, empty arrays, and partial nested items', () => {
    const incompleteDraft = {
      slug: 'camila-sweet-15-2026',
      eventType: 'quinceanera' as const,
      status: 'draft' as const,
      title: '',
      eventDate: '',
      honorees: [{ name: '', avatarUrl: '' }],
      blocksOrder: [
        { key: 'hero' as const, enabled: true, order: 0 },
        { key: 'itinerary' as const, enabled: true, order: 1 },
      ],
      blockData: {
        hero: { headline: '', coverImageUrl: '' },
        itinerary: {
          items: [
            { title: 'Ceremony' }, // missing id, time, venueName
          ],
          primaryMapsUrl: '',
        },
      },
      seo: { ogImageUrl: '' },
    };

    const result = EventDraftSchema.safeParse(incompleteDraft);
    expect(result.success).toBe(true);
  });

  it('rejects publishing when an active block has incomplete data', () => {
    const incompleteActive = {
      slug: 'incomplete-wedding',
      eventType: 'wedding' as const,
      status: 'draft' as const,
      title: 'Ana & Luis Wedding',
      eventDate: '2026-11-20T18:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Ana' }],
      blocksOrder: [
        { key: 'hero' as const, enabled: true, order: 0 },
        { key: 'itinerary' as const, enabled: true, order: 1 },
      ],
      blockData: {
        hero: { headline: 'Ana & Luis' },
        itinerary: {
          items: [], // empty: invalid when itinerary is active
        },
      },
    };

    const result = EventPublishSchema.safeParse(incompleteActive);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.join('.').startsWith('blockData.itinerary'))).toBe(
        true
      );
    }
  });

  it('allows publishing when an incomplete block is disabled (enabled: false)', () => {
    const publishable = {
      slug: 'valid-wedding',
      eventType: 'wedding' as const,
      status: 'draft' as const,
      title: 'Ana & Luis Wedding',
      eventDate: '2026-11-20T18:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Ana' }],
      blocksOrder: [
        { key: 'hero' as const, enabled: true, order: 0 },
        { key: 'itinerary' as const, enabled: false, order: 1 },
      ],
      blockData: {
        hero: { headline: 'Ana & Luis' },
        itinerary: {
          items: [], // disabled: must not block publishing
        },
      },
    };

    const result = EventPublishSchema.safeParse(publishable);
    expect(result.success).toBe(true);
  });

  it('allows publishing social blocks (gifts, guestbook) and enables moderation by default', () => {
    const withSocialBlocks = {
      slug: 'wedding-social-blocks',
      eventType: 'wedding' as const,
      status: 'draft' as const,
      title: 'Ana & Luis Wedding',
      eventDate: '2026-11-20T18:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Ana' }],
      blocksOrder: [
        { key: 'hero' as const, enabled: true, order: 0 },
        { key: 'gifts' as const, enabled: true, order: 1 },
        { key: 'guestbook' as const, enabled: true, order: 2 },
      ],
      blockData: {
        hero: { headline: 'Ana & Luis' },
        gifts: { registries: [] },
        guestbook: { promptText: 'Leave us a wish' },
      },
    };

    const result = EventPublishSchema.safeParse(withSocialBlocks);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.blockData.guestbook?.requireModeration).toBe(true);
    }
  });
});
