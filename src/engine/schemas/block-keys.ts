export const BLOCK_KEYS = [
  'hero',
  'hosts',
  'countdown',
  'itinerary',
  'rsvp',
  'gifts',
  'music',
  'guestbook',
  'hotels',
] as const;

export type BlockKey = (typeof BLOCK_KEYS)[number];

/**
 * Fase 2 habilita los 9 bloques completos en el Panel Admin y en publicación.
 */
export const AVAILABLE_BLOCK_KEYS = BLOCK_KEYS;

export type AvailableBlockKey = (typeof AVAILABLE_BLOCK_KEYS)[number];
