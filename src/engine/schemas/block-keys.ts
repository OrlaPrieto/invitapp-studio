export const BLOCK_KEYS = [
  'hero',
  'hosts',
  'countdown',
  'gallery',
  'itinerary',
  'rsvp',
  'gifts',
  'music',
  'guestbook',
  'hotels',
] as const;

export type BlockKey = (typeof BLOCK_KEYS)[number];

/**
 * All 10 blocks enabled for activation in the Admin Panel and publishing.
 */
export const AVAILABLE_BLOCK_KEYS = BLOCK_KEYS;

export type AvailableBlockKey = (typeof AVAILABLE_BLOCK_KEYS)[number];
