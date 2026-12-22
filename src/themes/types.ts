import type { ComponentType, ReactNode } from 'react';
import type { BlockKey } from '@/engine/schemas/block-keys';
import type { LocalizedText } from '@/engine/i18n/messages';
import type {
  EventPublicView,
  EventType,
  GuestbookPublicEntry,
  GuestPublicView,
  RsvpSubmissionInput,
  RsvpSubmissionResult,
} from '@/engine/schemas';

export interface ThemeTokens {
  '--bg-primary': string;
  '--surface': string;
  '--surface-elevated': string;
  '--text-primary': string;
  '--text-muted': string;
  '--accent': string;
  '--accent-secondary': string;
  '--border': string;
  '--font-display': string;
  '--font-body': string;
  '--radius': string;
}

export type ThemeTokenKey = keyof ThemeTokens;

export interface EditableColorDescriptor {
  token: '--bg-primary' | '--surface' | '--accent' | '--accent-secondary' | '--text-primary';
  label: LocalizedText;
  defaultValue: string;
}

export interface FontPreset {
  id: string;
  label: string;
  displayFont: string;
  bodyFont: string;
  googleFontsUrl?: string;
}

export interface AudioPreset {
  id: string;
  label: LocalizedText;
  url: string;
}

export interface BlockLabelMeta {
  title: LocalizedText;
  subtitle: LocalizedText;
}

export interface ThemeManifest {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  version: string;
  category: 'classic' | 'travel' | 'editorial' | 'cinema' | 'music';
  supportedEventTypes: readonly EventType[];
  previewImageUrl: string;
  defaultTokens: ThemeTokens;
  editableColors: readonly EditableColorDescriptor[];
  fontPresets: readonly FontPreset[];
  audioPresets: readonly AudioPreset[];
  blockLabels: Record<BlockKey, BlockLabelMeta>;
  defaultEnabledBlocks: readonly BlockKey[];
  defaultBlockOrder: readonly BlockKey[];
  capabilities: {
    supportsAudio: boolean;
    supportsEventDayMode: boolean;
    hasInteractiveIntro: boolean;
  };
}

export interface InvitationRuntimeContext {
  event: EventPublicView;
  guest: GuestPublicView | null;
  guestbookEntries: GuestbookPublicEntry[];
  isEventDay: boolean;
  isPreviewMode: boolean;
  countdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isFinished: boolean;
  };
  audio: {
    isPlaying: boolean;
    isAvailable: boolean;
    toggle: () => void;
  };
  actions: {
    submitRsvp: (payload: RsvpSubmissionInput) => Promise<RsvpSubmissionResult>;
    suggestSong: (payload: { title: string; artist: string }) => Promise<void>;
    signGuestbook: (payload: {
      author: string;
      message: string;
      audioUrl?: string;
    }) => Promise<{ pendingModeration: boolean }>;
    uploadVoiceNoteDirect: (file: File) => Promise<{ url: string }>;
    downloadCalendarIcs: () => void;
  };
}

export interface BaseBlockProps<K extends BlockKey> {
  blockKey: K;
  title: string;
  data: Partial<NonNullable<EventPublicView['blockData'][K]>>;
  runtime: InvitationRuntimeContext;
}

export type BlockPropsMap = {
  [K in BlockKey]: BaseBlockProps<K>;
};

export type ThemeBlockComponents = {
  [K in BlockKey]: ComponentType<BlockPropsMap[K]>;
};

export interface ThemeLayoutProps {
  manifest: ThemeManifest;
  bundleMarker: string;
  runtime: InvitationRuntimeContext;
  children: ReactNode;
}

export interface ThemePlugin {
  manifest: ThemeManifest;
  bundleMarker: string;
  Layout?: ComponentType<ThemeLayoutProps>;
  blocks: Partial<ThemeBlockComponents>;
}

export interface ThemeRegistryEntry {
  manifest: ThemeManifest;
  load: () => Promise<ThemePlugin>;
}
