import { describe, expect, it } from 'vitest';
import { EventDraftSchema } from '@/engine/schemas/event.schema';
import { toEventPublicView } from '@/engine/services/event.service';

describe('EventPublicView (Punto 6)', () => {
  it('excluye webhooks, campos internos y datos de bloques apagados (enabled: false)', () => {
    const draft = EventDraftSchema.parse({
      id: 'evt-secret-123',
      slug: 'boda-segura',
      eventType: 'wedding',
      status: 'active',
      title: 'Boda Segura',
      eventDate: '2026-10-17T22:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Clara' }],
      blocksOrder: [
        { key: 'hero', enabled: true, order: 0 },
        { key: 'itinerary', enabled: false, order: 1 },
        { key: 'rsvp', enabled: false, order: 2 },
      ],
      blockData: {
        hero: { headline: 'Clara & Tomás' },
        itinerary: {
          items: [
            {
              id: 'i1',
              time: '18:00',
              title: 'Salón Privado Secreto',
              venueName: 'Dirección Oculta',
            },
          ],
        },
        rsvp: {
          promptTitle: 'RSVP Deshabilitado',
        },
      },
      webhooks: {
        enabled: true,
        rsvpConfirmedUrl: 'https://n8n.privado.local/webhook/secreto',
        secretHeaderName: 'x-secret',
      },
    });

    const publicView = toEventPublicView(draft) as Record<string, unknown>;

    // Sin webhooks ni metadatos internos
    expect(publicView).not.toHaveProperty('webhooks');
    expect(publicView).not.toHaveProperty('id');
    expect(publicView).not.toHaveProperty('status');

    // Solo bloques habilitados en blocksOrder
    const blocksOrder = publicView.blocksOrder as Array<{ key: string; enabled: boolean }>;
    expect(blocksOrder.map((b) => b.key)).toEqual(['hero']);

    // blockData NO incluye datos de bloques apagados
    const blockData = publicView.blockData as Record<string, unknown>;
    expect(blockData.hero).toBeDefined();
    expect(blockData.itinerary).toBeUndefined();
    expect(blockData.rsvp).toBeUndefined();
  });
});
