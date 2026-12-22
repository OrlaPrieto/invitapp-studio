import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AVAILABLE_BLOCK_KEYS, BLOCK_KEYS } from '@/engine/schemas/block-keys';
import { pickLocalized } from '@/engine/i18n/messages';
import {
  DEFAULT_THEME_ID,
  listThemeManifests,
  loadThemePlugin,
  THEME_REGISTRY,
} from '@/themes/registry';
import { BlockResolver } from '@/engine/renderer/BlockResolver';
import type { InvitationRuntimeContext, ThemePlugin } from '@/themes/types';

function collectThemeFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectThemeFiles(full));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const mockRuntime: InvitationRuntimeContext = {
  event: {
    slug: 'test-wedding',
    eventType: 'wedding',
    title: 'Test Wedding',
    eventDate: '2026-10-17T22:00:00.000Z',
    timezone: 'America/Mexico_City',
    honorees: [{ id: 'h1', name: 'Elena', attributes: [] }],
    theme: {
      themeId: DEFAULT_THEME_ID,
      colorOverrides: {},
      audioEnabled: false,
      extraOptions: {},
    },
    blocksOrder: AVAILABLE_BLOCK_KEYS.map((key, idx) => ({
      key,
      enabled: true as const,
      order: idx,
    })),
    blockData: {
      hero: { headline: 'Elena & Mateo', ctaLabel: 'View Details' },
      hosts: { sectionTitle: 'Our Story', story: 'Sample story' },
      countdown: { label: 'Counting down' },
      gallery: {
        subtitle: 'Editorial session',
        layout: 'editorial',
        photos: [
          {
            id: 'p1',
            url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
            caption: 'Sample photo',
            aspect: 'portrait',
          },
        ],
      },
      itinerary: {
        items: [{ id: 'i1', time: '17:00', title: 'Ceremony', venueName: 'Main Parish' }],
      },
      rsvp: { promptTitle: 'Confirm Your Attendance' },
      gifts: { registries: [{ id: 'g1', label: 'Gift Registry' }] },
      music: { promptText: 'Suggest a song' },
      guestbook: { promptText: 'Leave us a message', requireModeration: true },
      hotels: { hotels: [{ id: 'ht1', name: 'Downtown Hotel' }] },
    },
    seo: {},
  },
  guest: {
    token: 'tok-test',
    name: 'Test Family',
    maxPasses: 2,
    confirmedPasses: 0,
    partyMembers: ['Guest 1', 'Guest 2'],
    attendingMembers: [],
    rsvpStatus: 'pending',
  },
  guestbookEntries: [],
  isEventDay: false,
  isPreviewMode: false,
  countdown: { days: 10, hours: 4, minutes: 20, seconds: 5, isFinished: false },
  audio: { isPlaying: false, isAvailable: false, toggle: () => {} },
  actions: {
    submitRsvp: async () => ({ ok: true, status: 'confirmed', confirmedPasses: 2 }),
    suggestSong: async () => {},
    signGuestbook: async () => ({ pendingModeration: true }),
    uploadVoiceNoteDirect: async () => ({
      url: 'https://res.cloudinary.com/demo/video/upload/test.webm',
    }),
    downloadCalendarIcs: () => {},
  },
};

describe('Automated ThemePlugin Contract', () => {
  it('registers classic-elegance (default) and travel-boarding', () => {
    expect(DEFAULT_THEME_ID).toBe('classic-elegance');
    expect(Object.keys(THEME_REGISTRY)).toEqual(['classic-elegance', 'travel-boarding']);
  });

  const manifests = listThemeManifests();

  for (const manifest of manifests) {
    describe(`Registered theme: ${manifest.id}`, () => {
      it('satisfies the synchronous manifest contract without bundle markers or CSS imports', () => {
        expect(manifest.id).toMatch(/^[a-z0-9-]+$/);
        for (const key of BLOCK_KEYS) {
          expect(manifest.blockLabels[key]).toBeDefined();
          expect(pickLocalized(manifest.blockLabels[key].title, 'es').length).toBeGreaterThan(0);
          expect(pickLocalized(manifest.blockLabels[key].title, 'en').length).toBeGreaterThan(0);
        }

        const manifestFile = path.join(process.cwd(), 'src/themes', manifest.id, 'manifest.ts');
        const rawManifest = fs.readFileSync(manifestFile, 'utf8');
        expect(rawManifest).not.toContain('INVITAPP_JS_MARKER::');
        expect(rawManifest).not.toContain('INVITAPP_CSS_MARKER::');
        expect(rawManifest).not.toContain('tokens.css');
      });

      it('lazy-loads with unique JS/CSS markers and zero forbidden imports or fetch()', async () => {
        const plugin = await loadThemePlugin(manifest.id);
        expect(plugin.manifest.id).toBe(manifest.id);
        expect(plugin.bundleMarker).toBe(`INVITAPP_JS_MARKER::${manifest.id}`);

        const themeDir = path.join(process.cwd(), 'src/themes', manifest.id);
        const files = collectThemeFiles(themeDir);
        const tokensCss = fs.readFileSync(path.join(themeDir, 'tokens.css'), 'utf8');
        expect(tokensCss).toContain(`INVITAPP_CSS_MARKER::${manifest.id}`);

        for (const file of files) {
          if (file.endsWith('.css')) continue;
          const content = fs.readFileSync(file, 'utf8');
          expect(content).not.toMatch(/from\s+['"]mongoose['"]/);
          expect(content).not.toMatch(/from\s+['"]@\/engine\/db/);
          expect(content).not.toMatch(/from\s+['"]@\/engine\/services/);
          expect(content).not.toMatch(/\bfetch\s*\(/);
        }
      });

      it('renders all 9 blocks (custom + automatic _base fallback)', async () => {
        const plugin = await loadThemePlugin(manifest.id);

        for (const key of AVAILABLE_BLOCK_KEYS) {
          const { unmount } = render(
            createElement(BlockResolver, { blockKey: key, plugin, runtime: mockRuntime })
          );
          unmount();
        }

        const emptyBlocksPlugin: ThemePlugin = {
          manifest: plugin.manifest,
          bundleMarker: plugin.bundleMarker,
          blocks: {},
        };
        render(
          createElement(BlockResolver, {
            blockKey: 'hero',
            plugin: emptyBlocksPlugin,
            runtime: mockRuntime,
          })
        );
        expect(screen.getByText('Elena & Mateo')).toBeInTheDocument();
      });
    });
  }
});
