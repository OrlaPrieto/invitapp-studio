import { describe, expect, it } from 'vitest';
import { EventDraftSchema } from '@/engine/schemas/event.schema';
import { toEventPublicView } from '@/engine/services/event.service';

describe('EventPublicView projection', () => {
  it('excludes webhooks, internal fields, and disabled block data (enabled: false)', () => {
    const draft = EventDraftSchema.parse({
      id: 'evt-secret-123',
      slug: 'secure-wedding',
      eventType: 'wedding',
      status: 'active',
      title: 'Secure Wedding',
      eventDate: '2026-10-17T22:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Clara' }],
      blocksOrder: [
        { key: 'hero', enabled: true, order: 0 },
        { key: 'itinerary', enabled: false, order: 1 },
        { key: 'rsvp', enabled: false, order: 2 },
      ],
      blockData: {
        hero: { headline: 'Clara & Thomas' },
        itinerary: {
          items: [
            {
              id: 'i1',
              time: '18:00',
              title: 'Private Secret Venue',
              venueName: 'Hidden Address',
            },
          ],
        },
        rsvp: {
          promptTitle: 'Disabled RSVP',
        },
      },
      webhooks: {
        enabled: true,
        rsvpConfirmedUrl: 'https://n8n.private.local/webhook/secret',
        secretHeaderName: 'x-secret',
      },
    });

    const publicView = toEventPublicView(draft) as Record<string, unknown>;

    expect(publicView).not.toHaveProperty('webhooks');
    expect(publicView).not.toHaveProperty('id');
    expect(publicView).not.toHaveProperty('status');

    const blocksOrder = publicView.blocksOrder as Array<{ key: string; enabled: boolean }>;
    expect(blocksOrder.map((b) => b.key)).toEqual(['hero']);

    const blockData = publicView.blockData as Record<string, unknown>;
    expect(blockData.hero).toBeDefined();
    expect(blockData.itinerary).toBeUndefined();
    expect(blockData.rsvp).toBeUndefined();
  });
});
