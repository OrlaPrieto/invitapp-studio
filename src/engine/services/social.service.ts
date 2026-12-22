import { randomUUID } from 'node:crypto';
import { connectToDatabase, isMongoConfigured } from '@/engine/db/client';
import { GuestbookEntryModel } from '@/engine/db/models/GuestbookEntry.model';
import { SongSuggestionModel } from '@/engine/db/models/SongSuggestion.model';
import {
  GuestbookEntryInputSchema,
  SongSuggestionInputSchema,
  type GuestbookAdminEntry,
  type GuestbookEntryInput,
  type GuestbookPublicEntry,
  type SongSuggestionInput,
  type SongSuggestionRecord,
} from '@/engine/schemas/social.schema';
import { findGuestByToken, getEventBySlug } from './event.service';

interface SocialMemoryStore {
  guestbook: Map<string, GuestbookAdminEntry>;
  songs: Map<string, SongSuggestionRecord>;
}

const globalForSocial = globalThis as unknown as { __invitappSocialStore?: SocialMemoryStore };

function getSocialStore(): SocialMemoryStore {
  if (!globalForSocial.__invitappSocialStore) {
    globalForSocial.__invitappSocialStore = {
      guestbook: new Map(),
      songs: new Map(),
    };
  }
  return globalForSocial.__invitappSocialStore;
}

export function resetSocialStoreForTests(): void {
  globalForSocial.__invitappSocialStore = {
    guestbook: new Map(),
    songs: new Map(),
  };
}

export async function submitSongSuggestion(
  rawInput: SongSuggestionInput
): Promise<{ ok: true; song: SongSuggestionRecord } | { ok: false; status: number; error: string }> {
  const parsed = SongSuggestionInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' };
  }

  const input = parsed.data;
  const event = await getEventBySlug(input.slug);
  if (!event || event.status !== 'active') {
    return { ok: false, status: 404, error: 'Evento no disponible.' };
  }

  const musicEnabled = event.blocksOrder.some((b) => b.key === 'music' && b.enabled);
  if (!musicEnabled) {
    return { ok: false, status: 400, error: 'Las sugerencias de música están deshabilitadas.' };
  }

  const guest = await findGuestByToken(event.id, input.guestToken);
  if (!guest) {
    return { ok: false, status: 404, error: 'Invitado no encontrado.' };
  }

  const maxPerGuest = event.blockData.music?.maxSuggestionsPerGuest ?? 2;
  const existingSongs = await listSongsByEvent(event.id);
  const guestCount = existingSongs.filter((s) => s.guestToken === guest.token).length;
  if (guestCount >= maxPerGuest) {
    return {
      ok: false,
      status: 400,
      error: `Ya alcanzaste el máximo de ${maxPerGuest} canciones sugeridas.`,
    };
  }

  const now = new Date().toISOString();

  if (isMongoConfigured()) {
    await connectToDatabase();
    const created = await SongSuggestionModel.create({
      eventId: event.id,
      guestToken: guest.token,
      guestName: guest.name,
      title: input.title.trim(),
      artist: input.artist.trim(),
    });
    return {
      ok: true,
      song: {
        id: String(created._id),
        eventId: event.id,
        guestToken: guest.token,
        guestName: guest.name,
        title: created.title,
        artist: created.artist,
        createdAt: created.createdAt.toISOString(),
      },
    };
  }

  const song: SongSuggestionRecord = {
    id: `song-${randomUUID().slice(0, 8)}`,
    eventId: event.id,
    guestToken: guest.token,
    guestName: guest.name,
    title: input.title.trim(),
    artist: input.artist.trim(),
    createdAt: now,
  };
  getSocialStore().songs.set(song.id, song);
  return { ok: true, song };
}

export async function listSongsByEvent(eventId: string): Promise<SongSuggestionRecord[]> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await SongSuggestionModel.find({ eventId }).sort({ createdAt: -1 }).lean();
    return docs.map((d) => ({
      id: String(d._id),
      eventId: d.eventId,
      guestToken: d.guestToken,
      guestName: d.guestName,
      title: d.title,
      artist: d.artist,
      createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : String(d.createdAt),
    }));
  }

  return Array.from(getSocialStore().songs.values())
    .filter((s) => s.eventId === eventId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function submitGuestbookEntry(
  rawInput: GuestbookEntryInput
): Promise<
  | { ok: true; entry: GuestbookAdminEntry; pendingModeration: boolean }
  | { ok: false; status: number; error: string }
> {
  const parsed = GuestbookEntryInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: parsed.error.issues[0]?.message ?? 'Mensaje inválido.' };
  }

  const input = parsed.data;
  const event = await getEventBySlug(input.slug);
  if (!event || event.status !== 'active') {
    return { ok: false, status: 404, error: 'Evento no disponible.' };
  }

  const guestbookEnabled = event.blocksOrder.some((b) => b.key === 'guestbook' && b.enabled);
  if (!guestbookEnabled) {
    return { ok: false, status: 400, error: 'El libro de firmas está deshabilitado.' };
  }

  const guest = await findGuestByToken(event.id, input.guestToken);
  if (!guest) {
    return { ok: false, status: 404, error: 'Invitado no encontrado.' };
  }

  /** Moderación activa por defecto si el campo no fue explícitamente desactivado */
  const requireModeration = event.blockData.guestbook?.requireModeration ?? true;
  const approved = !requireModeration;
  const now = new Date().toISOString();

  if (isMongoConfigured()) {
    await connectToDatabase();
    const created = await GuestbookEntryModel.create({
      eventId: event.id,
      guestToken: guest.token,
      author: input.author.trim(),
      message: input.message.trim(),
      audioUrl: input.audioUrl,
      approved,
    });
    return {
      ok: true,
      pendingModeration: requireModeration,
      entry: {
        id: String(created._id),
        eventId: event.id,
        guestToken: guest.token,
        author: created.author,
        message: created.message,
        audioUrl: created.audioUrl,
        approved: created.approved,
        createdAt: created.createdAt.toISOString(),
      },
    };
  }

  const entry: GuestbookAdminEntry = {
    id: `gb-${randomUUID().slice(0, 8)}`,
    eventId: event.id,
    guestToken: guest.token,
    author: input.author.trim(),
    message: input.message.trim(),
    audioUrl: input.audioUrl,
    approved,
    createdAt: now,
  };
  getSocialStore().guestbook.set(entry.id, entry);
  return { ok: true, entry, pendingModeration: requireModeration };
}

export async function listApprovedGuestbookEntries(eventId: string): Promise<GuestbookPublicEntry[]> {
  const all = await listAllGuestbookEntriesForAdmin(eventId);
  return all
    .filter((entry) => entry.approved)
    .map(({ id, author, message, audioUrl, createdAt }) => ({
      id,
      author,
      message,
      audioUrl,
      createdAt,
    }));
}

export async function listAllGuestbookEntriesForAdmin(
  eventId: string
): Promise<GuestbookAdminEntry[]> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await GuestbookEntryModel.find({ eventId }).sort({ createdAt: -1 }).lean();
    return docs.map((d) => ({
      id: String(d._id),
      eventId: d.eventId,
      guestToken: d.guestToken,
      author: d.author,
      message: d.message,
      audioUrl: d.audioUrl,
      approved: d.approved,
      createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : String(d.createdAt),
    }));
  }

  return Array.from(getSocialStore().guestbook.values())
    .filter((e) => e.eventId === eventId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function moderateGuestbookEntry(
  eventId: string,
  entryId: string,
  approved: boolean
): Promise<GuestbookAdminEntry | null> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const updated = await GuestbookEntryModel.findOneAndUpdate(
      { _id: entryId, eventId },
      { approved },
      { new: true }
    ).lean();
    if (!updated) return null;
    return {
      id: String(updated._id),
      eventId: updated.eventId,
      guestToken: updated.guestToken,
      author: updated.author,
      message: updated.message,
      audioUrl: updated.audioUrl,
      approved: updated.approved,
      createdAt: updated.createdAt instanceof Date ? updated.createdAt.toISOString() : String(updated.createdAt),
    };
  }

  const store = getSocialStore();
  const existing = store.guestbook.get(entryId);
  if (!existing || existing.eventId !== eventId) return null;
  const updated: GuestbookAdminEntry = { ...existing, approved };
  store.guestbook.set(entryId, updated);
  return updated;
}
