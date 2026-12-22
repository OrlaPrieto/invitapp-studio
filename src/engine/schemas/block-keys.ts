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
 * Bloques habilitados para activación en el Panel Admin y publicación en Fase 1.
 * En Fase 2 se amplía para incluir gifts, music, guestbook y hotels.
 */
export const AVAILABLE_BLOCK_KEYS = [
  'hero',
  'hosts',
  'countdown',
  'itinerary',
  'rsvp',
] as const satisfies readonly BlockKey[];

export type AvailableBlockKey = (typeof AVAILABLE_BLOCK_KEYS)[number];
