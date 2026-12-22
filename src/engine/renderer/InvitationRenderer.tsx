'use client';

import { useCallback, useEffect, useState } from 'react';
import '@/themes/_base/tokens.css';
import type { EventPublicView } from '@/engine/schemas/event.schema';
import type { GuestPublicView } from '@/engine/schemas/guest.schema';
import type { GuestbookPublicEntry } from '@/engine/schemas/social.schema';
import type { SignedUploadPayload } from '@/engine/services/media-sign.service';
import { buildCalendarIcs } from '@/engine/services/calendar.service';
import { useCountdown } from '@/engine/hooks/useCountdown';
import { useAudioPlayer } from '@/engine/hooks/useAudioPlayer';
import { useRsvp } from '@/engine/hooks/useRsvp';
import { useI18n } from '@/engine/i18n/I18nProvider';
import { LanguageSwitcher } from '@/engine/i18n/LanguageSwitcher';
import { loadThemePlugin } from '@/themes/registry';
import { BaseLayout } from '@/themes/_base/Layout';
import type { InvitationRuntimeContext, ThemePlugin } from '@/themes/types';
import { ThemeStyleProvider } from './ThemeStyleProvider';
import { BlockResolver } from './BlockResolver';

interface InvitationRendererProps {
  event: EventPublicView;
  guest: GuestPublicView | null;
  guestbookEntries?: GuestbookPublicEntry[];
  isEventDay: boolean;
  isPreviewMode: boolean;
}

export function InvitationRenderer({
  event,
  guest,
  guestbookEntries = [],
  isEventDay,
  isPreviewMode,
}: InvitationRendererProps) {
  const { t } = useI18n();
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

  const suggestSong = useCallback(
    async (payload: { title: string; artist: string }) => {
      if (isPreviewMode || !guest) return;
      const res = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: event.slug,
          guestToken: guest.token,
          ...payload,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? 'Could not submit song suggestion.');
      }
    },
    [event.slug, guest, isPreviewMode]
  );

  const signGuestbook = useCallback(
    async (payload: { author: string; message: string; audioUrl?: string }) => {
      if (isPreviewMode || !guest) {
        return { pendingModeration: true };
      }
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: event.slug,
          guestToken: guest.token,
          ...payload,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        pendingModeration?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? 'Could not submit guestbook entry.');
      }
      return { pendingModeration: Boolean(data.pendingModeration) };
    },
    [event.slug, guest, isPreviewMode]
  );

  const uploadVoiceNoteDirect = useCallback(
    async (file: File): Promise<{ url: string }> => {
      if (isPreviewMode || !guest) {
        throw new Error('Voice note uploads require a valid guest link.');
      }

      const signRes = await fetch('/api/upload/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose: 'audio',
          mimeType: file.type || 'audio/webm',
          bytes: file.size,
          fileName: file.name,
          guestToken: guest.token,
        }),
      });

      const signed = (await signRes.json()) as SignedUploadPayload & { error?: string };
      if (!signRes.ok) {
        throw new Error(signed.error ?? 'Could not authorize audio upload.');
      }

      if (signed.provider === 'r2') {
        const putRes = await fetch(signed.uploadUrl, {
          method: 'PUT',
          headers: signed.headers,
          body: file,
        });
        if (!putRes.ok) {
          throw new Error('Failed to upload audio to R2.');
        }
        return { url: signed.publicUrl };
      }

      const form = new FormData();
      form.append('file', file);
      form.append('api_key', signed.fields.api_key);
      form.append('timestamp', signed.fields.timestamp);
      form.append('folder', signed.fields.folder);
      form.append('public_id', signed.fields.public_id);
      form.append('signature', signed.fields.signature);

      const uploadRes = await fetch(signed.uploadUrl, {
        method: 'POST',
        body: form,
      });
      const uploaded = (await uploadRes.json()) as { secure_url?: string };
      if (!uploadRes.ok || !uploaded.secure_url) {
        throw new Error('Failed to upload audio to Cloudinary.');
      }
      return { url: uploaded.secure_url };
    },
    [guest, isPreviewMode]
  );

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
        {t.common.loadingInvitation}
      </div>
    );
  }

  const runtime: InvitationRuntimeContext = {
    event,
    guest,
    guestbookEntries,
    isEventDay,
    isPreviewMode,
    countdown,
    audio,
    actions: {
      submitRsvp,
      suggestSong,
      signGuestbook,
      uploadVoiceNoteDirect,
      downloadCalendarIcs,
    },
  };

  const Layout = plugin.Layout ?? BaseLayout;
  const activeBlocks = event.blocksOrder
    .filter((b) => b.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <ThemeStyleProvider manifest={plugin.manifest} overrides={event.theme}>
      <div className="fixed top-3 right-3 z-40">
        <LanguageSwitcher />
      </div>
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
