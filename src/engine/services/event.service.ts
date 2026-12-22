import { randomBytes, randomUUID } from 'node:crypto';
import { connectToDatabase, isMongoConfigured } from '@/engine/db/client';
import { EventModel } from '@/engine/db/models/Event.model';
import { GuestModel } from '@/engine/db/models/Guest.model';
import { AVAILABLE_BLOCK_KEYS, type BlockKey } from '@/engine/schemas/block-keys';
import {
  EventDraftSchema,
  EventPublishSchema,
  type EventDraft,
  type EventDraftInput,
  type EventPublicView,
  type EventStatus,
} from '@/engine/schemas/event.schema';
import {
  GuestCreateSchema,
  type GuestCreateInput,
  type GuestPublicView,
  type GuestRsvpStatus,
} from '@/engine/schemas/guest.schema';
import { computeIsEventDay } from './event-day.service';
import { verifyGuestQrToken } from './qr.service';

export interface EventRecord extends EventDraft {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface GuestRecord extends GuestPublicView {
  id: string;
  eventId: string;
  phone?: string;
  checkedInAt?: string;
  respondedAt?: string;
}

export interface PublicInvitationResolution {
  event: EventPublicView;
  guest: GuestPublicView | null;
  isPreviewMode: boolean;
  isEventDay: boolean;
}

export interface EventMetrics {
  totalGuests: number;
  confirmedGuests: number;
  declinedGuests: number;
  pendingGuests: number;
  assignedPasses: number;
  confirmedPasses: number;
  checkedInGuests: number;
  checkedInPasses: number;
  familiesCount: number;
}

/**
 * Safe projection for the guest browser.
 * Excludes webhooks, internal fields, and any block with `enabled: false`.
 */
export function toEventPublicView(event: EventDraft): EventPublicView {
  const enabledBlocks = event.blocksOrder
    .filter((block) => block.enabled)
    .sort((a, b) => a.order - b.order)
    .map((block) => ({
      ...block,
      enabled: true as const,
    }));

  const publicBlockData: EventPublicView['blockData'] = {};

  for (const block of enabledBlocks) {
    const key = block.key as BlockKey;
    const value = event.blockData[key];
    if (value !== undefined) {
      assignBlockData(publicBlockData, key, value);
    }
  }

  return {
    slug: event.slug,
    eventType: event.eventType,
    title: event.title,
    eventDate: event.eventDate ?? '',
    timezone: event.timezone,
    honorees: event.honorees,
    theme: event.theme,
    blocksOrder: enabledBlocks,
    blockData: publicBlockData,
    seo: {
      ogTitle: event.seo.ogTitle || undefined,
      ogDescription: event.seo.ogDescription || undefined,
      ogImageUrl: event.seo.ogImageUrl || undefined,
    },
  };
}

function assignBlockData<K extends BlockKey>(
  target: EventPublicView['blockData'],
  key: K,
  value: EventPublicView['blockData'][K]
): void {
  target[key] = value;
}

export function toGuestPublicView(guest: GuestRecord): GuestPublicView {
  return {
    token: guest.token,
    name: guest.name,
    maxPasses: guest.maxPasses,
    confirmedPasses: guest.confirmedPasses,
    partyMembers: guest.partyMembers,
    attendingMembers: guest.attendingMembers,
    rsvpStatus: guest.rsvpStatus,
    dietaryNotes: guest.dietaryNotes,
    tableName: guest.tableName,
    qrCodeToken: guest.qrCodeToken,
  };
}

/* ---------- In-memory store (local dev without MongoDB and tests) ---------- */

const DEFAULT_DEMO_EVENT_ID = 'evt-demo-elena-mateo';
const TRAVEL_DEMO_EVENT_ID = 'evt-demo-valeria-alejandro';

function createInitialDemoEvents(): Map<string, EventRecord> {
  const now = new Date().toISOString();
  const demoEvent: EventRecord = {
    id: DEFAULT_DEMO_EVENT_ID,
    slug: 'elena-and-mateo',
    eventType: 'wedding',
    status: 'active',
    title: 'Boda Elena & Mateo',
    eventDate: '2027-10-17T22:00:00.000Z',
    timezone: 'America/Mexico_City',
    honorees: [
      {
        id: 'h1',
        name: 'Elena Valdés',
        roleLabel: 'La Novia',
        bio: 'Amante del café de especialidad, la arquitectura y los atardeceres.',
        attributes: [],
      },
      {
        id: 'h2',
        name: 'Mateo Serrano',
        roleLabel: 'El Novio',
        bio: 'Fotógrafo de fin de semana, fan de la música acústica y los viajes largos.',
        attributes: [],
      },
    ],
    theme: {
      themeId: 'classic-elegance',
      colorOverrides: {},
      fontPresetId: 'cormorant-inter',
      audioEnabled: false,
      extraOptions: {},
    },
    blocksOrder: [
      { key: 'hero', enabled: true, order: 0 },
      { key: 'hosts', enabled: true, order: 1 },
      { key: 'countdown', enabled: true, order: 2 },
      { key: 'gallery', enabled: true, order: 3 },
      { key: 'itinerary', enabled: true, order: 4 },
      { key: 'rsvp', enabled: true, order: 5 },
      { key: 'gifts', enabled: false, order: 6 },
      { key: 'music', enabled: false, order: 7 },
      { key: 'guestbook', enabled: false, order: 8 },
      { key: 'hotels', enabled: false, order: 9 },
    ],
    blockData: {
      hero: {
        eyebrow: 'NOS CASAMOS',
        headline: 'Elena & Mateo',
        subheadline: '17 de Octubre, 2027 · San Miguel de Allende',
        ctaLabel: 'Ver detalles',
        coverImageUrl:
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1080&q=85',
      },
      hosts: {
        sectionTitle: 'Nuestra Historia',
        story:
          'Después de cinco años compartiendo viajes, sobremesas y sueños, queremos celebrar contigo el inicio de nuestra siguiente etapa.',
        dressCode: 'Formal / Etiqueta Rigurosa',
        couplePhotoUrl:
          'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=85',
      },
      countdown: {
        label: 'Cuenta regresiva para el gran día',
        finishedMessage: '¡Hoy celebramos nuestra boda!',
      },
      gallery: {
        subtitle: 'Momentos capturados en nuestra sesión pre-boda',
        layout: 'editorial',
        photos: [
          {
            id: 'ph-1',
            url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1080&q=85',
            caption: 'Atardecer en San Miguel',
            aspect: 'landscape',
          },
          {
            id: 'ph-2',
            url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=85',
            caption: 'Nuestra sesión editorial',
            aspect: 'portrait',
          },
          {
            id: 'ph-3',
            url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=800&q=85',
            caption: 'Detalles del compromiso',
            aspect: 'portrait',
          },
          {
            id: 'ph-4',
            url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1080&q=85',
            caption: 'El comienzo de siempre',
            aspect: 'landscape',
          },
        ],
      },
      itinerary: {
        items: [
          {
            id: 'it-1',
            time: '16:30',
            title: 'Ceremonia Religiosa',
            venueName: 'Parroquia de San Miguel Arcángel',
            address: 'Plaza Principal s/n, Centro Histórico',
            mapsUrl: 'https://maps.google.com/?q=Parroquia+de+San+Miguel+Arcangel',
            iconKey: 'ceremony',
          },
          {
            id: 'it-2',
            time: '18:30',
            title: 'Cóctel de Bienvenida',
            venueName: 'Jardín de los Naranjos',
            address: 'Calz. de la Estación 45',
            mapsUrl: 'https://maps.google.com/?q=San+Miguel+de+Allende',
            iconKey: 'cocktail',
          },
          {
            id: 'it-3',
            time: '20:00',
            title: 'Banquete y Recepción',
            venueName: 'Hacienda San Gabriel',
            address: 'Camino a Dolores km 3',
            mapsUrl: 'https://maps.google.com/?q=San+Miguel+de+Allende',
            iconKey: 'dinner',
          },
        ],
        primaryMapsUrl: 'https://maps.google.com/?q=Parroquia+de+San+Miguel+Arcangel',
        enableAddToCalendar: true,
      },
      rsvp: {
        promptTitle: 'Confirma tu asistencia',
        acceptLabel: 'Sí, asistiré',
        declineLabel: 'No podré asistir',
        allowDietaryNotes: true,
        allowIndividualGuestSelection: true,
        generateQrPass: true,
      },
    },
    webhooks: {
      enabled: false,
      secretHeaderName: 'x-invitapp-signature',
    },
    seo: {
      ogTitle: 'Boda Elena & Mateo · 17 Oct 2027',
      ogDescription: 'Acompáñanos a celebrar nuestra boda en San Miguel de Allende.',
    },
    createdAt: now,
    updatedAt: now,
  };

  const travelDemoEvent: EventRecord = {
    id: TRAVEL_DEMO_EVENT_ID,
    slug: 'valeria-and-alejandro',
    eventType: 'wedding',
    status: 'active',
    title: 'Boda Valeria & Alejandro (Viajes)',
    eventDate: '2027-10-17T22:00:00.000Z',
    timezone: 'America/Mexico_City',
    honorees: [
      { id: 'v1', name: 'Valeria Méndez', roleLabel: 'Pasajera 1', attributes: [] },
      { id: 'v2', name: 'Alejandro Ruiz', roleLabel: 'Pasajero 2', attributes: [] },
    ],
    theme: {
      themeId: 'travel-boarding',
      colorOverrides: {},
      fontPresetId: 'playfair-inter',
      audioEnabled: false,
      extraOptions: {},
    },
    blocksOrder: [
      { key: 'hero', enabled: true, order: 0 },
      { key: 'hosts', enabled: true, order: 1 },
      { key: 'countdown', enabled: true, order: 2 },
      { key: 'gallery', enabled: true, order: 3 },
      { key: 'itinerary', enabled: true, order: 4 },
      { key: 'rsvp', enabled: true, order: 5 },
      { key: 'gifts', enabled: true, order: 6 },
      { key: 'music', enabled: true, order: 7 },
      { key: 'guestbook', enabled: true, order: 8 },
      { key: 'hotels', enabled: true, order: 9 },
    ],
    blockData: {
      hero: {
        eyebrow: 'WEDDING AIRLINES · BOARDING PASS',
        headline: 'Valeria & Alejandro',
        subheadline: 'Boda Destino en Oaxaca',
        ctaLabel: 'Desliza para embarcar',
        originLabel: 'CDMX',
        destinationLabel: 'OAXACA, MÉXICO',
        eventCode: 'VA-2027',
        coverImageUrl:
          'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1080&q=85',
      },
      hosts: {
        sectionTitle: 'Oaxaca · Boda Destino',
        story: 'Empaca tus maletas y acompáñanos a celebrar en nuestro destino favorito.',
        dressCode: 'Guayabera Formal / Summer Chic',
        couplePhotoUrl:
          'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=85',
      },
      countdown: {
        label: 'Tiempo para el despegue',
        finishedMessage: '¡Bienvenidos a bordo!',
      },
      gallery: {
        subtitle: 'Postales de nuestra aventura rumbo a Oaxaca',
        layout: 'editorial',
        photos: [
          {
            id: 'tph-1',
            url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1080&q=85',
            caption: 'Nuestro destino soñado',
            aspect: 'landscape',
          },
          {
            id: 'tph-2',
            url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=800&q=85',
            caption: 'Listos para despegar',
            aspect: 'portrait',
          },
          {
            id: 'tph-3',
            url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=85',
            caption: 'Juntos por el mundo',
            aspect: 'portrait',
          },
        ],
      },
      itinerary: {
        items: [
          {
            id: 'tb-1',
            code: 'VA-1630',
            time: '16:30',
            title: 'Ceremonia Religiosa',
            venueName: 'Templo de Santo Domingo',
            mapsUrl: 'https://maps.google.com/?q=Templo+de+Santo+Domingo+Oaxaca',
            statusLabel: 'A TIEMPO',
            iconKey: 'ceremony',
          },
          {
            id: 'tb-2',
            code: 'VA-1800',
            time: '18:00',
            title: 'Cóctel de Bienvenida',
            venueName: 'Jardín Etnobotánico',
            statusLabel: 'PUERTA ABIERTA',
            iconKey: 'cocktail',
          },
          {
            id: 'tb-3',
            code: 'VA-1930',
            time: '19:30',
            title: 'Banquete y Recepción',
            venueName: 'Quinta Real Oaxaca',
            statusLabel: 'ABORDANDO',
            iconKey: 'dinner',
          },
        ],
        enableAddToCalendar: true,
      },
      rsvp: {
        promptTitle: 'Check-in Online',
        acceptLabel: 'Confirmar Check-in',
        declineLabel: 'No podré viajar',
        allowDietaryNotes: true,
        allowIndividualGuestSelection: true,
        generateQrPass: true,
      },
      gifts: {
        introText: 'Tu presencia en Oaxaca es nuestro mejor regalo. Si deseas sumarte a nuestra luna de miel:',
        registries: [
          {
            id: 'g1',
            label: 'Fondo de Luna de Miel (Regalar Millas)',
            bankName: 'BBVA',
            bankClabe: '012180001234567890',
          },
        ],
      },
      music: {
        promptText: '¿Qué canción no puede faltar en la pista?',
        maxSuggestionsPerGuest: 2,
      },
      guestbook: {
        promptText: 'Déjanos un mensaje en nuestra bitácora de viaje',
        allowVoiceNotes: true,
        requireModeration: true,
      },
      hotels: {
        hotels: [
          {
            id: 'ht-1',
            name: 'Hotel Quinta Real Oaxaca',
            promoCode: 'BODAVA2027',
            distanceNote: 'A 3 minutos caminando de Santo Domingo',
          },
        ],
      },
    },
    webhooks: { enabled: false, secretHeaderName: 'x-invitapp-signature' },
    seo: {
      ogTitle: 'Boda Valeria & Alejandro · Oaxaca 2027',
      ogDescription: 'Pase de abordar para nuestra boda destino en Oaxaca.',
    },
    createdAt: now,
    updatedAt: now,
  };

  return new Map([
    [demoEvent.id, demoEvent],
    [travelDemoEvent.id, travelDemoEvent],
  ]);
}

function createInitialDemoGuests(): Map<string, GuestRecord> {
  const guests: GuestRecord[] = [
    {
      id: 'gst-1',
      eventId: DEFAULT_DEMO_EVENT_ID,
      token: 'demo-martinez',
      name: 'Familia Martínez',
      phone: '525512345678',
      maxPasses: 3,
      confirmedPasses: 0,
      partyMembers: ['Carlos Martínez', 'Laura Gómez', 'Sofía Martínez'],
      attendingMembers: [],
      rsvpStatus: 'pending',
    },
    {
      id: 'gst-2',
      eventId: DEFAULT_DEMO_EVENT_ID,
      token: 'demo-vega',
      name: 'Sofía Vega',
      phone: '525598765432',
      maxPasses: 2,
      confirmedPasses: 2,
      partyMembers: ['Sofía Vega', 'Diego Morales'],
      attendingMembers: ['Sofía Vega', 'Diego Morales'],
      rsvpStatus: 'confirmed',
      dietaryNotes: 'Sin mariscos',
      respondedAt: new Date().toISOString(),
    },
    {
      id: 'gst-3',
      eventId: DEFAULT_DEMO_EVENT_ID,
      token: 'demo-torres',
      name: 'Eduardo Torres',
      phone: '525544332211',
      maxPasses: 1,
      confirmedPasses: 0,
      partyMembers: ['Eduardo Torres'],
      attendingMembers: [],
      rsvpStatus: 'pending',
    },
    {
      id: 'gst-4',
      eventId: TRAVEL_DEMO_EVENT_ID,
      token: 'travel-martinez',
      name: 'Familia Martínez',
      phone: '525512345678',
      maxPasses: 3,
      confirmedPasses: 0,
      partyMembers: ['Valeria M.', 'Javier M.', 'Camila M.'],
      attendingMembers: [],
      rsvpStatus: 'pending',
    },
  ];

  return new Map(guests.map((g) => [g.id, g]));
}

interface MemoryStore {
  events: Map<string, EventRecord>;
  guests: Map<string, GuestRecord>;
}

const globalForStore = globalThis as unknown as { __invitappMemoryStore?: MemoryStore };

function getMemoryStore(): MemoryStore {
  if (!globalForStore.__invitappMemoryStore) {
    globalForStore.__invitappMemoryStore = {
      events: createInitialDemoEvents(),
      guests: createInitialDemoGuests(),
    };
  }
  return globalForStore.__invitappMemoryStore;
}

export function resetMemoryStoreForTests(): void {
  globalForStore.__invitappMemoryStore = {
    events: createInitialDemoEvents(),
    guests: createInitialDemoGuests(),
  };
}

function normalizeBlocksForPhase(blocks: EventDraft['blocksOrder']): EventDraft['blocksOrder'] {
  const allowed = new Set<string>(AVAILABLE_BLOCK_KEYS);
  return blocks.map((block) => ({
    ...block,
    enabled: allowed.has(block.key) ? block.enabled : false,
  }));
}

export async function listEvents(): Promise<EventRecord[]> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await EventModel.find().sort({ updatedAt: -1 }).lean();
    return docs.map((doc) => ({
      ...doc,
      id: String(doc._id),
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
      updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
    }));
  }
  return Array.from(getMemoryStore().events.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
}

export async function getEventById(eventId: string): Promise<EventRecord | null> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const doc = await EventModel.findById(eventId).lean();
    if (!doc) return null;
    return {
      ...doc,
      id: String(doc._id),
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
      updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
    };
  }
  return getMemoryStore().events.get(eventId) ?? null;
}

export async function getEventBySlug(slug: string): Promise<EventRecord | null> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const doc = await EventModel.findOne({ slug }).lean();
    if (!doc) return null;
    return {
      ...doc,
      id: String(doc._id),
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
      updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
    };
  }
  for (const event of getMemoryStore().events.values()) {
    if (event.slug === slug) return event;
  }
  return null;
}

export async function createEventDraft(input: EventDraftInput): Promise<EventRecord> {
  const parsed = EventDraftSchema.parse(input);
  const defaultBlocks =
    parsed.blocksOrder.length > 0
      ? normalizeBlocksForPhase(parsed.blocksOrder)
      : AVAILABLE_BLOCK_KEYS.map((key, index) => ({ key, enabled: true, order: index }));

  const now = new Date().toISOString();

  if (isMongoConfigured()) {
    await connectToDatabase();
    const created = await EventModel.create({
      ...parsed,
      status: 'draft',
      blocksOrder: defaultBlocks,
    });
    return {
      ...parsed,
      id: String(created._id),
      status: 'draft',
      blocksOrder: defaultBlocks,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  const store = getMemoryStore();
  for (const existing of store.events.values()) {
    if (existing.slug === parsed.slug) {
      throw new Error(`An event with slug "${parsed.slug}" already exists.`);
    }
  }

  const id = `evt-${randomUUID().slice(0, 8)}`;
  const record: EventRecord = {
    ...parsed,
    id,
    status: 'draft',
    blocksOrder: defaultBlocks,
    createdAt: now,
    updatedAt: now,
  };
  store.events.set(id, record);
  return record;
}

export async function updateEventDraft(
  eventId: string,
  patch: Partial<EventDraftInput>
): Promise<EventRecord | null> {
  const existing = await getEventById(eventId);
  if (!existing) return null;

  const merged = EventDraftSchema.parse({
    ...existing,
    ...patch,
    id: existing.id,
    theme: patch.theme ? { ...existing.theme, ...patch.theme } : existing.theme,
    blockData: patch.blockData ? { ...existing.blockData, ...patch.blockData } : existing.blockData,
    seo: patch.seo ? { ...existing.seo, ...patch.seo } : existing.seo,
    webhooks: patch.webhooks ? { ...existing.webhooks, ...patch.webhooks } : existing.webhooks,
  });

  const normalizedBlocks = normalizeBlocksForPhase(merged.blocksOrder);
  const updatedAt = new Date().toISOString();

  if (isMongoConfigured()) {
    await connectToDatabase();
    const updated = await EventModel.findByIdAndUpdate(
      eventId,
      { ...merged, blocksOrder: normalizedBlocks },
      { new: true }
    ).lean();
    if (!updated) return null;
    return {
      ...updated,
      id: String(updated._id),
      createdAt: updated.createdAt instanceof Date ? updated.createdAt.toISOString() : String(updated.createdAt),
      updatedAt: updated.updatedAt instanceof Date ? updated.updatedAt.toISOString() : String(updated.updatedAt),
    };
  }

  const record: EventRecord = {
    ...merged,
    id: existing.id,
    blocksOrder: normalizedBlocks,
    createdAt: existing.createdAt,
    updatedAt,
  };
  getMemoryStore().events.set(existing.id, record);
  return record;
}

export async function publishEvent(
  eventId: string
): Promise<{ ok: true; event: EventRecord } | { ok: false; issues: Array<{ path: string; message: string }> }> {
  const existing = await getEventById(eventId);
  if (!existing) {
    return { ok: false, issues: [{ path: 'id', message: 'Event not found.' }] };
  }

  const validation = EventPublishSchema.safeParse(existing);
  if (!validation.success) {
    return {
      ok: false,
      issues: validation.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    };
  }

  const updated = await setEventStatus(eventId, 'active');
  if (!updated) {
    return { ok: false, issues: [{ path: 'id', message: 'Could not publish event.' }] };
  }
  return { ok: true, event: updated };
}

export async function setEventStatus(eventId: string, status: EventStatus): Promise<EventRecord | null> {
  return updateEventDraft(eventId, { status });
}

export async function deleteEvent(eventId: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const res = await EventModel.findByIdAndDelete(eventId);
    if (res) {
      await GuestModel.deleteMany({ eventId });
      return true;
    }
    return false;
  }
  const store = getMemoryStore();
  const existed = store.events.delete(eventId);
  if (existed) {
    for (const [guestId, guest] of store.guests.entries()) {
      if (guest.eventId === eventId) store.guests.delete(guestId);
    }
  }
  return existed;
}

/* ---------- Guests ---------- */

export async function listGuestsByEvent(eventId: string): Promise<GuestRecord[]> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await GuestModel.find({ eventId }).sort({ createdAt: -1 }).lean();
    return docs.map((doc) => ({
      id: String(doc._id),
      eventId: doc.eventId,
      token: doc.token,
      name: doc.name,
      phone: doc.phone,
      maxPasses: doc.maxPasses,
      confirmedPasses: doc.confirmedPasses,
      partyMembers: doc.partyMembers,
      attendingMembers: doc.attendingMembers,
      rsvpStatus: doc.rsvpStatus,
      dietaryNotes: doc.dietaryNotes,
      tableName: doc.tableName,
      qrCodeToken: doc.qrCodeToken,
      checkedInAt: doc.checkedInAt ? doc.checkedInAt.toISOString() : undefined,
      respondedAt: doc.respondedAt ? doc.respondedAt.toISOString() : undefined,
    }));
  }
  return Array.from(getMemoryStore().guests.values()).filter((g) => g.eventId === eventId);
}

export async function findGuestByToken(eventId: string, token: string): Promise<GuestRecord | null> {
  if (!token) return null;
  if (isMongoConfigured()) {
    await connectToDatabase();
    const doc = await GuestModel.findOne({ eventId, token }).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      eventId: doc.eventId,
      token: doc.token,
      name: doc.name,
      phone: doc.phone,
      maxPasses: doc.maxPasses,
      confirmedPasses: doc.confirmedPasses,
      partyMembers: doc.partyMembers,
      attendingMembers: doc.attendingMembers,
      rsvpStatus: doc.rsvpStatus,
      dietaryNotes: doc.dietaryNotes,
      tableName: doc.tableName,
      qrCodeToken: doc.qrCodeToken,
      checkedInAt: doc.checkedInAt ? doc.checkedInAt.toISOString() : undefined,
      respondedAt: doc.respondedAt ? doc.respondedAt.toISOString() : undefined,
    };
  }
  for (const guest of getMemoryStore().guests.values()) {
    if (guest.eventId === eventId && guest.token === token) {
      return guest;
    }
  }
  return null;
}

export async function createGuest(eventId: string, input: GuestCreateInput): Promise<GuestRecord> {
  const parsed = GuestCreateSchema.parse(input);
  const token = randomBytes(6).toString('hex');

  if (isMongoConfigured()) {
    await connectToDatabase();
    const created = await GuestModel.create({
      eventId,
      token,
      ...parsed,
      confirmedPasses: 0,
      attendingMembers: [],
      rsvpStatus: 'pending',
    });
    return {
      id: String(created._id),
      eventId,
      token: created.token,
      name: created.name,
      phone: created.phone,
      maxPasses: created.maxPasses,
      confirmedPasses: 0,
      partyMembers: created.partyMembers,
      attendingMembers: [],
      rsvpStatus: 'pending',
      tableName: created.tableName,
    };
  }

  const record: GuestRecord = {
    id: `gst-${randomUUID().slice(0, 8)}`,
    eventId,
    token,
    name: parsed.name,
    phone: parsed.phone,
    maxPasses: parsed.maxPasses,
    confirmedPasses: 0,
    partyMembers: parsed.partyMembers.length > 0 ? parsed.partyMembers : [parsed.name],
    attendingMembers: [],
    rsvpStatus: 'pending',
    tableName: parsed.tableName,
  };
  getMemoryStore().guests.set(record.id, record);
  return record;
}

export async function updateGuestRsvpRecord(
  guestId: string,
  update: {
    rsvpStatus: GuestRsvpStatus;
    confirmedPasses: number;
    attendingMembers: string[];
    dietaryNotes?: string;
    qrCodeToken?: string;
  }
): Promise<GuestRecord | null> {
  const respondedAt = new Date().toISOString();

  if (isMongoConfigured()) {
    await connectToDatabase();
    const updated = await GuestModel.findByIdAndUpdate(
      guestId,
      { ...update, respondedAt: new Date(respondedAt) },
      { new: true }
    ).lean();
    if (!updated) return null;
    return {
      id: String(updated._id),
      eventId: updated.eventId,
      token: updated.token,
      name: updated.name,
      phone: updated.phone,
      maxPasses: updated.maxPasses,
      confirmedPasses: updated.confirmedPasses,
      partyMembers: updated.partyMembers,
      attendingMembers: updated.attendingMembers,
      rsvpStatus: updated.rsvpStatus,
      dietaryNotes: updated.dietaryNotes,
      tableName: updated.tableName,
      qrCodeToken: updated.qrCodeToken,
      checkedInAt: updated.checkedInAt ? updated.checkedInAt.toISOString() : undefined,
      respondedAt,
    };
  }

  const store = getMemoryStore();
  const existing = store.guests.get(guestId);
  if (!existing) return null;
  const updated: GuestRecord = {
    ...existing,
    ...update,
    respondedAt,
  };
  store.guests.set(guestId, updated);
  return updated;
}

export async function updateGuestTable(
  eventId: string,
  guestId: string,
  tableName: string
): Promise<GuestRecord | null> {
  const cleanTable = tableName.trim() || undefined;
  if (isMongoConfigured()) {
    await connectToDatabase();
    const updated = await GuestModel.findOneAndUpdate(
      { _id: guestId, eventId },
      { tableName: cleanTable },
      { new: true }
    ).lean();
    if (!updated) return null;
    return {
      id: String(updated._id),
      eventId: updated.eventId,
      token: updated.token,
      name: updated.name,
      phone: updated.phone,
      maxPasses: updated.maxPasses,
      confirmedPasses: updated.confirmedPasses,
      partyMembers: updated.partyMembers,
      attendingMembers: updated.attendingMembers,
      rsvpStatus: updated.rsvpStatus,
      dietaryNotes: updated.dietaryNotes,
      tableName: updated.tableName,
      qrCodeToken: updated.qrCodeToken,
      checkedInAt: updated.checkedInAt ? updated.checkedInAt.toISOString() : undefined,
      respondedAt: updated.respondedAt ? updated.respondedAt.toISOString() : undefined,
    };
  }

  const store = getMemoryStore();
  const existing = store.guests.get(guestId);
  if (!existing || existing.eventId !== eventId) return null;
  const updated: GuestRecord = { ...existing, tableName: cleanTable };
  store.guests.set(guestId, updated);
  return updated;
}

export async function checkInGuestByQr(
  qrToken: string
): Promise<
  | { ok: true; guest: GuestRecord }
  | { ok: false; status: number; error: string; alreadyCheckedIn?: boolean }
> {
  const verified = verifyGuestQrToken(qrToken);
  if (!verified) {
    return { ok: false, status: 400, error: 'Invalid or tampered QR code.' };
  }

  const guest = await findGuestByToken(verified.eventId, verified.guestToken);
  if (!guest) {
    return { ok: false, status: 404, error: 'Guest not found for this QR pass.' };
  }

  if (guest.rsvpStatus !== 'confirmed') {
    return { ok: false, status: 409, error: 'Guest does not have an active RSVP confirmation.' };
  }

  if (guest.checkedInAt) {
    return {
      ok: false,
      status: 409,
      alreadyCheckedIn: true,
      error: `This pass has already been scanned (${guest.name}).`,
    };
  }

  const checkedInAt = new Date().toISOString();
  if (isMongoConfigured()) {
    await connectToDatabase();
    await GuestModel.findByIdAndUpdate(guest.id, { checkedInAt: new Date(checkedInAt) });
  } else {
    getMemoryStore().guests.set(guest.id, { ...guest, checkedInAt });
  }

  return { ok: true, guest: { ...guest, checkedInAt } };
}

export function computeEventMetrics(guests: readonly GuestRecord[]): EventMetrics {
  let confirmedGuests = 0;
  let declinedGuests = 0;
  let pendingGuests = 0;
  let assignedPasses = 0;
  let confirmedPasses = 0;
  let checkedInGuests = 0;
  let checkedInPasses = 0;

  for (const guest of guests) {
    assignedPasses += guest.maxPasses;
    confirmedPasses += guest.confirmedPasses;
    if (guest.rsvpStatus === 'confirmed') confirmedGuests += 1;
    else if (guest.rsvpStatus === 'declined') declinedGuests += 1;
    else pendingGuests += 1;
    if (guest.checkedInAt) {
      checkedInGuests += 1;
      checkedInPasses += guest.confirmedPasses;
    }
  }

  return {
    totalGuests: guests.length,
    confirmedGuests,
    declinedGuests,
    pendingGuests,
    assignedPasses,
    confirmedPasses,
    checkedInGuests,
    checkedInPasses,
    familiesCount: guests.length,
  };
}

/**
 * Resolves a public invitation enforcing the visibility matrix:
 * - archived: NEVER public (null -> 404).
 * - draft: visible only when hasAdminSession === true (otherwise null -> 404).
 * - ?preview=1 and &eventDay=1: only take effect when hasAdminSession === true.
 */
export async function resolvePublicInvitation(
  slug: string,
  options: {
    guestToken?: string | null;
    hasAdminSession: boolean;
    previewRequested: boolean;
    eventDayRequested: boolean;
    now?: Date;
  }
): Promise<PublicInvitationResolution | null> {
  const event = await getEventBySlug(slug);
  if (!event) return null;

  if (event.status === 'archived') {
    return null;
  }

  if (event.status === 'draft' && !options.hasAdminSession) {
    return null;
  }

  const isPreviewMode = options.hasAdminSession && options.previewRequested;
  const isEventDay = computeIsEventDay(event.eventDate, event.timezone, {
    now: options.now,
    previewEventDayOverride: isPreviewMode && options.eventDayRequested,
  });

  const guestRecord = options.guestToken
    ? await findGuestByToken(event.id, options.guestToken)
    : null;

  return {
    event: toEventPublicView(event),
    guest: guestRecord ? toGuestPublicView(guestRecord) : null,
    isPreviewMode,
    isEventDay,
  };
}
