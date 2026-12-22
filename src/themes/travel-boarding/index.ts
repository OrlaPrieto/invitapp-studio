import './tokens.css';
import type { ThemePlugin } from '@/themes/types';
import { travelBoardingManifest } from './manifest';
import { TravelBoardingLayout } from './Layout';
import { TravelHeroBlock } from './blocks/HeroBlock';
import { TravelHostsBlock } from './blocks/HostsBlock';
import { TravelItineraryBlock } from './blocks/ItineraryBlock';
import { TravelRsvpBlock } from './blocks/RsvpBlock';
import { TravelGiftsBlock } from './blocks/GiftsBlock';

export const travelBoardingTheme: ThemePlugin = {
  manifest: travelBoardingManifest,
  bundleMarker: 'INVITAPP_JS_MARKER::travel-boarding',
  Layout: TravelBoardingLayout,
  blocks: {
    hero: TravelHeroBlock,
    hosts: TravelHostsBlock,
    itinerary: TravelItineraryBlock,
    rsvp: TravelRsvpBlock,
    gifts: TravelGiftsBlock,
    // countdown, music, guestbook, and hotels automatically fall back to src/themes/_base/blocks/
  },
};
