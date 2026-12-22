import { describe, expect, it } from 'vitest';
import { AVAILABLE_BLOCK_KEYS, BLOCK_KEYS } from '@/engine/schemas/block-keys';

describe('block-keys (Fase 2)', () => {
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

  it('habilita los 9 bloques completos en AVAILABLE_BLOCK_KEYS en Fase 2', () => {
    expect(AVAILABLE_BLOCK_KEYS).toEqual(BLOCK_KEYS);
  });
});
