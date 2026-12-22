import { describe, expect, it } from 'vitest';
import { AVAILABLE_BLOCK_KEYS, BLOCK_KEYS } from '@/engine/schemas/block-keys';

describe('block-keys', () => {
  it('defines all 10 blocks in the master contract (including gallery)', () => {
    expect(BLOCK_KEYS).toEqual([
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
    ]);
  });

  it('enables all 10 blocks in AVAILABLE_BLOCK_KEYS', () => {
    expect(AVAILABLE_BLOCK_KEYS).toEqual(BLOCK_KEYS);
  });
});
