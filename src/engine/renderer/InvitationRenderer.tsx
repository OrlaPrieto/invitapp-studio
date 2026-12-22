'use client';

import { useCallback, useEffect, useState } from 'react';
import '@/themes/_base/tokens.css';
import type { EventPublicView } from '@/engine/schemas/event.schema';
import type { GuestPublicView } from '@/engine/schemas/guest.schema';
import { buildCalendarIcs } from '@/engine/services/calendar.service';
import { useCountdown } from '@/engine/hooks/useCountdown';
import { useAudioPlayer } from '@/engine/hooks/useAudioPlayer';
import { useRsvp } from '@/engine/hooks/useRsvp';
import { loadThemePlugin } from '@/themes/registry';
import { BaseLayout } from '@/themes/_base/Layout';
import type { InvitationRuntimeContext, ThemePlugin } from '@/themes/types';
import { ThemeStyleProvider } from './ThemeStyleProvider';
import { BlockResolver } from './BlockResolver';

interface InvitationRendererProps {
  event: EventPublicView;
  guest: GuestPublicView | null;
  isEventDay: boolean;
  isPreviewMode: boolean;
}

export function InvitationRenderer({
  event,
  guest,
  isEventDay,
  isPreviewMode,
}: InvitationRendererProps) {
  const [plugin, setPlugin] = useState<ThemePlugin | null>(null);
  const countdown = useCountdown(event.eventDate);
  const audio = useAudioPlayer(event.theme.audioUrl, event.theme.audioEnabled);
  const { submitRsvp } = useRsvp(isPreviewMode);

  useEffect(() => {
    let active = true;
    void loadThemePlugin(event.theme.themeId).then((loaded) => {
      if (active) setPlugin(loaded);
    });
    return () => {
      active = false;
    };
  }, [event.theme.themeId]);

  const downloadCalendarIcs = useCallback(() => {
    const ics = buildCalendarIcs(event);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${event.slug}.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, [event]);

  if (!plugin) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#faf7f2] text-xs uppercase tracking-[0.2em] text-stone-500">
        Cargando invitación...
      </div>
    );
  }

  const runtime: InvitationRuntimeContext = {
    event,
    guest,
    isEventDay,
    isPreviewMode,
    countdown,
    audio,
    actions: {
      submitRsvp,
      downloadCalendarIcs,
    },
  };

  const Layout = plugin.Layout ?? BaseLayout;
  const activeBlocks = event.blocksOrder
    .filter((b) => b.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <ThemeStyleProvider manifest={plugin.manifest} overrides={event.theme}>
      <Layout manifest={plugin.manifest} bundleMarker={plugin.bundleMarker} runtime={runtime}>
        {activeBlocks.map((block) => (
          <BlockResolver
            key={block.key}
            blockKey={block.key}
            customTitle={block.customTitle}
            plugin={plugin}
            runtime={runtime}
          />
        ))}
      </Layout>
    </ThemeStyleProvider>
  );
}
