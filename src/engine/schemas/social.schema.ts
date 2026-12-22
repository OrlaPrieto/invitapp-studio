import { z } from 'zod';

export const SongSuggestionInputSchema = z.object({
  slug: z.string().min(3).max(80),
  guestToken: z.string().min(4).max(120),
  title: z.string().min(1, 'Escribe el nombre de la canción').max(120),
  artist: z.string().min(1, 'Escribe el artista').max(100),
});

export const GuestbookEntryInputSchema = z.object({
  slug: z.string().min(3).max(80),
  guestToken: z.string().min(4).max(120),
  author: z.string().min(1, 'Escribe tu nombre').max(80),
  message: z.string().min(2, 'Escribe un mensaje').max(500),
  audioUrl: z.string().url().optional(),
});

export const GuestbookModerationSchema = z.object({
  entryId: z.string().min(1),
  approved: z.boolean(),
});

export interface GuestbookPublicEntry {
  id: string;
  author: string;
  message: string;
  audioUrl?: string;
  createdAt: string;
}

export interface GuestbookAdminEntry extends GuestbookPublicEntry {
  eventId: string;
  guestToken: string;
  approved: boolean;
}

export interface SongSuggestionRecord {
  id: string;
  eventId: string;
  guestToken: string;
  guestName: string;
  title: string;
  artist: string;
  createdAt: string;
}

export type SongSuggestionInput = z.infer<typeof SongSuggestionInputSchema>;
export type GuestbookEntryInput = z.infer<typeof GuestbookEntryInputSchema>;
