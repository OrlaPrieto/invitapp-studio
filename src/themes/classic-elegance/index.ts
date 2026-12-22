import './tokens.css';
import type { ThemePlugin } from '@/themes/types';
import { classicEleganceManifest } from './manifest';
import { ClassicEleganceLayout } from './Layout';
import { ClassicHeroBlock } from './blocks/HeroBlock';
import { ClassicHostsBlock } from './blocks/HostsBlock';
import { ClassicCountdownBlock } from './blocks/CountdownBlock';
import { ClassicItineraryBlock } from './blocks/ItineraryBlock';
import { ClassicRsvpBlock } from './blocks/RsvpBlock';

export const classicEleganceTheme: ThemePlugin = {
  manifest: classicEleganceManifest,
  bundleMarker: 'INVITAPP_JS_MARKER::classic-elegance',
  Layout: ClassicEleganceLayout,
  blocks: {
    hero: ClassicHeroBlock,
    hosts: ClassicHostsBlock,
    countdown: ClassicCountdownBlock,
    itinerary: ClassicItineraryBlock,
    rsvp: ClassicRsvpBlock,
  },
};
