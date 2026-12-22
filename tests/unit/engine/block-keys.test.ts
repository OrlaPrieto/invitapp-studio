import { describe, expect, it } from 'vitest';
import { AVAILABLE_BLOCK_KEYS, BLOCK_KEYS } from '@/engine/schemas/block-keys';

describe('block-keys', () => {
  it('defines all 9 blocks in the master contract', () => {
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

  it('enables all 9 blocks in AVAILABLE_BLOCK_KEYS', () => {
    expect(AVAILABLE_BLOCK_KEYS).toEqual(BLOCK_KEYS);
  });
});
