import { describe, expect, it } from 'vitest';
import { EventDraftSchema, EventPublishSchema } from '@/engine/schemas/event.schema';

describe('EventDraftSchema vs EventPublishSchema (Punto 2 y Punto 5)', () => {
  it('permite guardar borradores con textos vacíos, listas vacías y datos anidados a medias', () => {
    const incompleteDraft = {
      slug: 'xv-camila-2026',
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
            { title: 'Misa' }, // falta id, time, venueName
          ],
          primaryMapsUrl: '',
        },
      },
      seo: { ogImageUrl: '' },
    };

    const result = EventDraftSchema.safeParse(incompleteDraft);
    expect(result.success).toBe(true);
  });

  it('rechaza publicar cuando un bloque activo tiene datos incompletos', () => {
    const incompleteActive = {
      slug: 'boda-incompleta',
      eventType: 'wedding' as const,
      status: 'draft' as const,
      title: 'Boda Ana & Luis',
      eventDate: '2026-11-20T18:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Ana' }],
      blocksOrder: [
        { key: 'hero' as const, enabled: true, order: 0 },
        { key: 'itinerary' as const, enabled: true, order: 1 },
      ],
      blockData: {
        hero: { headline: 'Ana & Luis' },
        itinerary: {
          items: [], // vacío: inválido al publicar si itinerary está activo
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

  it('permite publicar si el bloque incompleto está apagado (enabled: false)', () => {
    const publishable = {
      slug: 'boda-valida',
      eventType: 'wedding' as const,
      status: 'draft' as const,
      title: 'Boda Ana & Luis',
      eventDate: '2026-11-20T18:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Ana' }],
      blocksOrder: [
        { key: 'hero' as const, enabled: true, order: 0 },
        { key: 'itinerary' as const, enabled: false, order: 1 },
      ],
      blockData: {
        hero: { headline: 'Ana & Luis' },
        itinerary: {
          items: [], // apagado: no debe bloquear publicación
        },
      },
    };

    const result = EventPublishSchema.safeParse(publishable);
    expect(result.success).toBe(true);
  });

  it('rechaza activar bloques fuera de Fase 1 (ej. gifts) al publicar', () => {
    const withPhase2Block = {
      slug: 'boda-fase-2',
      eventType: 'wedding' as const,
      status: 'draft' as const,
      title: 'Boda Ana & Luis',
      eventDate: '2026-11-20T18:00:00.000Z',
      honorees: [{ id: 'h1', name: 'Ana' }],
      blocksOrder: [
        { key: 'hero' as const, enabled: true, order: 0 },
        { key: 'gifts' as const, enabled: true, order: 1 },
      ],
      blockData: {
        hero: { headline: 'Ana & Luis' },
        gifts: { registries: [] },
      },
    };

    const result = EventPublishSchema.safeParse(withPhase2Block);
    expect(result.success).toBe(false);
  });
});
