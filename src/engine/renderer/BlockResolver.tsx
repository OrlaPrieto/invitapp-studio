'use client';

import type { BlockKey } from '@/engine/schemas/block-keys';
import type { InvitationRuntimeContext, ThemePlugin } from '@/themes/types';
import { BaseHeroBlock } from '@/themes/_base/blocks/HeroBlock';
import { BaseHostsBlock } from '@/themes/_base/blocks/HostsBlock';
import { BaseCountdownBlock } from '@/themes/_base/blocks/CountdownBlock';
import { BaseItineraryBlock } from '@/themes/_base/blocks/ItineraryBlock';
import { BaseRsvpBlock } from '@/themes/_base/blocks/RsvpBlock';

interface BlockResolverProps {
  blockKey: BlockKey;
  customTitle?: string;
  plugin: ThemePlugin;
  runtime: InvitationRuntimeContext;
}

export function BlockResolver({ blockKey, customTitle, plugin, runtime }: BlockResolverProps) {
  const defaultTitle = plugin.manifest.blockLabels[blockKey].title;
  const title = customTitle?.trim() || defaultTitle;

  switch (blockKey) {
    case 'hero': {
      const Component = plugin.blocks.hero ?? BaseHeroBlock;
      return (
        <Component
          blockKey="hero"
          title={title}
          data={runtime.event.blockData.hero ?? {}}
          runtime={runtime}
        />
      );
    }
    case 'hosts': {
      const Component = plugin.blocks.hosts ?? BaseHostsBlock;
      return (
        <Component
          blockKey="hosts"
          title={title}
          data={runtime.event.blockData.hosts ?? {}}
          runtime={runtime}
        />
      );
    }
    case 'countdown': {
      const Component = plugin.blocks.countdown ?? BaseCountdownBlock;
      return (
        <Component
          blockKey="countdown"
          title={title}
          data={runtime.event.blockData.countdown ?? {}}
          runtime={runtime}
        />
      );
    }
    case 'itinerary': {
      const Component = plugin.blocks.itinerary ?? BaseItineraryBlock;
      return (
        <Component
          blockKey="itinerary"
          title={title}
          data={runtime.event.blockData.itinerary ?? {}}
          runtime={runtime}
        />
      );
    }
    case 'rsvp': {
      const Component = plugin.blocks.rsvp ?? BaseRsvpBlock;
      return (
        <Component
          blockKey="rsvp"
          title={title}
          data={runtime.event.blockData.rsvp ?? {}}
          runtime={runtime}
        />
      );
    }
    default:
      return null;
  }
}
