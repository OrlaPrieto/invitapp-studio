import { describe, expect, it } from 'vitest';
import { AVAILABLE_BLOCK_KEYS, BLOCK_KEYS } from '@/engine/schemas/block-keys';

describe('block-keys (Fase 0 / Fase 1)', () => {
  it('mantiene los 9 bloques definidos en el contrato maestro', () => {
    expect(BLOCK_KEYS).toEqual([
      'hero',
      'hosts',
      'countdown',
      'itinerary',
      'rsvp',
      'gifts',
      'music',
      'guestbook',
      'hotels',
    ]);
  });

  it('habilita únicamente los 5 bloques de Fase 1 en AVAILABLE_BLOCK_KEYS', () => {
    expect(AVAILABLE_BLOCK_KEYS).toEqual(['hero', 'hosts', 'countdown', 'itinerary', 'rsvp']);
  });
});
