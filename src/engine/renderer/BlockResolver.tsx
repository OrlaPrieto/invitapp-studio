'use client';

import type { BlockKey } from '@/engine/schemas/block-keys';
import { useI18n } from '@/engine/i18n/I18nProvider';
import { pickLocalized } from '@/engine/i18n/messages';
import type { InvitationRuntimeContext, ThemePlugin } from '@/themes/types';
import { BaseHeroBlock } from '@/themes/_base/blocks/HeroBlock';
import { BaseHostsBlock } from '@/themes/_base/blocks/HostsBlock';
import { BaseCountdownBlock } from '@/themes/_base/blocks/CountdownBlock';
import { BaseGalleryBlock } from '@/themes/_base/blocks/GalleryBlock';
import { BaseItineraryBlock } from '@/themes/_base/blocks/ItineraryBlock';
import { BaseRsvpBlock } from '@/themes/_base/blocks/RsvpBlock';
import { BaseGiftsBlock } from '@/themes/_base/blocks/GiftsBlock';
import { BaseMusicBlock } from '@/themes/_base/blocks/MusicBlock';
import { BaseGuestbookBlock } from '@/themes/_base/blocks/GuestbookBlock';
import { BaseHotelsBlock } from '@/themes/_base/blocks/HotelsBlock';

interface BlockResolverProps {
  blockKey: BlockKey;
  customTitle?: string;
  plugin: ThemePlugin;
  runtime: InvitationRuntimeContext;
}

export function BlockResolver({ blockKey, customTitle, plugin, runtime }: BlockResolverProps) {
  const { locale } = useI18n();
  const defaultTitle = pickLocalized(plugin.manifest.blockLabels[blockKey].title, locale);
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
    case 'gallery': {
      const Component = plugin.blocks.gallery ?? BaseGalleryBlock;
      return (
        <Component
          blockKey="gallery"
          title={title}
          data={runtime.event.blockData.gallery ?? {}}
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
    case 'gifts': {
      const Component = plugin.blocks.gifts ?? BaseGiftsBlock;
      return (
        <Component
          blockKey="gifts"
          title={title}
          data={runtime.event.blockData.gifts ?? {}}
          runtime={runtime}
        />
      );
    }
    case 'music': {
      const Component = plugin.blocks.music ?? BaseMusicBlock;
      return (
        <Component
          blockKey="music"
          title={title}
          data={runtime.event.blockData.music ?? {}}
          runtime={runtime}
        />
      );
    }
    case 'guestbook': {
      const Component = plugin.blocks.guestbook ?? BaseGuestbookBlock;
      return (
        <Component
          blockKey="guestbook"
          title={title}
          data={runtime.event.blockData.guestbook ?? {}}
          runtime={runtime}
        />
      );
    }
    case 'hotels': {
      const Component = plugin.blocks.hotels ?? BaseHotelsBlock;
      return (
        <Component
          blockKey="hotels"
          title={title}
          data={runtime.event.blockData.hotels ?? {}}
          runtime={runtime}
        />
      );
    }
    default:
      return null;
  }
}
