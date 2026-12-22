import { z } from 'zod';
import { AVAILABLE_BLOCK_KEYS, BLOCK_KEYS, type BlockKey } from './block-keys';

export const EventTypeSchema = z.enum(['wedding', 'quinceanera', 'other']);
export type EventType = z.infer<typeof EventTypeSchema>;

export const EventStatusSchema = z.enum(['draft', 'active', 'archived']);
export type EventStatus = z.infer<typeof EventStatusSchema>;

const HexColorSchema = z
  .string()
  .regex(/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/, 'Must be a valid hexadecimal color');

const DraftString = z.string().optional();
const DraftUrl = z.union([z.string().url(), z.literal('')]).optional();

/* ---------- 1) STRICT SCHEMAS (used when publishing) ---------- */

export const HonoreeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  roleLabel: z.string().max(40).optional(),
  avatarUrl: z.string().url().optional(),
  bio: z.string().max(400).optional(),
  attributes: z
    .array(z.object({ label: z.string().max(30), value: z.string().max(80) }))
    .max(6)
    .default([]),
});

export const ItineraryItemSchema = z.object({
  id: z.string().min(1),
  code: z.string().max(20).optional(),
  time: z.string().min(1).max(20),
  title: z.string().min(1).max(100),
  venueName: z.string().min(1).max(120),
  address: z.string().max(200).optional(),
  mapsUrl: z.string().url().optional(),
  statusLabel: z.string().max(30).optional(),
  iconKey: z.enum(['ceremony', 'cocktail', 'dinner', 'party', 'custom']).default('custom'),
});

export const BlockDataSchemas = {
  hero: z.object({
    eyebrow: z.string().max(80).optional(),
    headline: z.string().min(1).max(120),
    subheadline: z.string().max(160).optional(),
    ctaLabel: z.string().min(1).max(50).default('Open Invitation'),
    originLabel: z.string().max(40).optional(),
    destinationLabel: z.string().max(60).optional(),
    eventCode: z.string().max(20).optional(),
    coverImageUrl: z.string().url().optional(),
  }),
  hosts: z.object({
    sectionTitle: z.string().min(1).max(80).default('Our Story'),
    story: z.string().max(1000).optional(),
    dressCode: z.string().max(120).optional(),
    couplePhotoUrl: z.string().url().optional(),
  }),
  countdown: z.object({
    label: z.string().min(1).max(80).default('Counting down'),
    finishedMessage: z.string().min(1).max(120).default('Today is the big day!'),
  }),
  gallery: z.object({
    subtitle: z.string().max(160).optional(),
    layout: z.enum(['editorial', 'masonry', 'carousel']).default('editorial'),
    photos: z
      .array(
        z.object({
          id: z.string().min(1),
          url: z.string().url(),
          caption: z.string().max(120).optional(),
          aspect: z.enum(['portrait', 'landscape', 'square']).default('portrait'),
        })
      )
      .min(1)
      .max(20),
  }),
  itinerary: z.object({
    items: z.array(ItineraryItemSchema).min(1).max(12),
    primaryMapsUrl: z.string().url().optional(),
    enableAddToCalendar: z.boolean().default(true),
  }),
  rsvp: z.object({
    deadline: z.string().datetime().optional(),
    promptTitle: z.string().min(1).max(80).default('Confirm your attendance'),
    acceptLabel: z.string().min(1).max(40).default('Accept'),
    declineLabel: z.string().min(1).max(40).default('Decline'),
    allowDietaryNotes: z.boolean().default(true),
    allowIndividualGuestSelection: z.boolean().default(true),
    generateQrPass: z.boolean().default(false),
  }),
  gifts: z.object({
    introText: z.string().max(300).optional(),
    registries: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1).max(80),
          url: z.string().url().optional(),
          bankClabe: z.string().max(30).optional(),
          bankName: z.string().max(60).optional(),
        })
      )
      .max(8)
      .default([]),
  }),
  music: z.object({
    promptText: z.string().min(1).max(160).default('Which song must be played on the dance floor?'),
    maxSuggestionsPerGuest: z.number().int().min(1).max(5).default(2),
  }),
  guestbook: z.object({
    promptText: z.string().min(1).max(160).default('Leave us a message to remember forever'),
    allowVoiceNotes: z.boolean().default(false),
    requireModeration: z.boolean().default(true),
  }),
  hotels: z.object({
    travelGuideUrl: z.string().url().optional(),
    hotels: z
      .array(
        z.object({
          id: z.string().min(1),
          name: z.string().min(1).max(100),
          promoCode: z.string().max(40).optional(),
          bookingUrl: z.string().url().optional(),
          distanceNote: z.string().max(80).optional(),
        })
      )
      .max(10)
      .default([]),
  }),
} as const;

export type BlockDataMap = {
  [K in keyof typeof BlockDataSchemas]: z.infer<(typeof BlockDataSchemas)[K]>;
};

/* ---------- 2) RELAXED SCHEMAS FOR INCOMPLETE NESTED DRAFTS ---------- */

const DraftHonoreeSchema = z.object({
  id: DraftString,
  name: DraftString,
  roleLabel: DraftString,
  avatarUrl: DraftUrl,
  bio: DraftString,
  attributes: z.array(z.object({ label: DraftString, value: DraftString })).default([]),
});

const DraftItineraryItemSchema = z.object({
  id: DraftString,
  code: DraftString,
  time: DraftString,
  title: DraftString,
  venueName: DraftString,
  address: DraftString,
  mapsUrl: DraftUrl,
  statusLabel: DraftString,
  iconKey: z.enum(['ceremony', 'cocktail', 'dinner', 'party', 'custom']).optional(),
});

export const DraftBlockDataSchema = z.object({
  hero: z
    .object({
      eyebrow: DraftString,
      headline: DraftString,
      subheadline: DraftString,
      ctaLabel: DraftString,
      originLabel: DraftString,
      destinationLabel: DraftString,
      eventCode: DraftString,
      coverImageUrl: DraftUrl,
    })
    .optional(),
  hosts: z
    .object({
      sectionTitle: DraftString,
      story: DraftString,
      dressCode: DraftString,
      couplePhotoUrl: DraftUrl,
    })
    .optional(),
  countdown: z
    .object({
      label: DraftString,
      finishedMessage: DraftString,
    })
    .optional(),
  gallery: z
    .object({
      subtitle: DraftString,
      layout: z.enum(['editorial', 'masonry', 'carousel']).optional(),
      photos: z
        .array(
          z.object({
            id: DraftString,
            url: DraftUrl,
            caption: DraftString,
            aspect: z.enum(['portrait', 'landscape', 'square']).optional(),
          })
        )
        .default([]),
    })
    .optional(),
  itinerary: z
    .object({
      items: z.array(DraftItineraryItemSchema).default([]),
      primaryMapsUrl: DraftUrl,
      enableAddToCalendar: z.boolean().optional(),
    })
    .optional(),
  rsvp: z
    .object({
      deadline: DraftString,
      promptTitle: DraftString,
      acceptLabel: DraftString,
      declineLabel: DraftString,
      allowDietaryNotes: z.boolean().optional(),
      allowIndividualGuestSelection: z.boolean().optional(),
      generateQrPass: z.boolean().optional(),
    })
    .optional(),
  gifts: z
    .object({
      introText: DraftString,
      registries: z
        .array(
          z.object({
            id: DraftString,
            label: DraftString,
            url: DraftUrl,
            bankClabe: DraftString,
            bankName: DraftString,
          })
        )
        .default([]),
    })
    .optional(),
  music: z
    .object({
      promptText: DraftString,
      maxSuggestionsPerGuest: z.number().int().min(1).max(5).optional(),
    })
    .optional(),
  guestbook: z
    .object({
      promptText: DraftString,
      allowVoiceNotes: z.boolean().optional(),
      requireModeration: z.boolean().default(true),
    })
    .optional(),
  hotels: z
    .object({
      travelGuideUrl: DraftUrl,
      hotels: z
        .array(
          z.object({
            id: DraftString,
            name: DraftString,
            promoCode: DraftString,
            bookingUrl: DraftUrl,
            distanceNote: DraftString,
          })
        )
        .default([]),
    })
    .optional(),
});

export const BlockStateSchema = z.object({
  key: z.enum(BLOCK_KEYS),
  enabled: z.boolean(),
  order: z.number().int().min(0),
  customTitle: z.string().max(80).optional(),
});

export const ThemeOverrideSchema = z.object({
  themeId: z.string().regex(/^[a-z0-9-]+$/).default('classic-elegance'),
  colorOverrides: z
    .object({
      '--bg-primary': HexColorSchema.optional(),
      '--surface': HexColorSchema.optional(),
      '--accent': HexColorSchema.optional(),
      '--accent-secondary': HexColorSchema.optional(),
      '--text-primary': HexColorSchema.optional(),
    })
    .default({}),
  fontPresetId: DraftString,
  audioUrl: DraftUrl,
  audioEnabled: z.boolean().default(false),
  extraOptions: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
});

export const WebhookConfigSchema = z.object({
  enabled: z.boolean().default(false),
  rsvpConfirmedUrl: DraftUrl,
  secretHeaderName: z.string().max(60).default('x-invitapp-signature'),
});

/**
 * EventDraftSchema: allows incomplete drafts (empty strings, empty arrays, partial nested items).
 */
export const EventDraftSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must be kebab-case').min(3).max(80),
  eventType: EventTypeSchema.default('wedding'),
  status: EventStatusSchema.default('draft'),
  title: z.string().max(120).default(''),
  eventDate: DraftString,
  timezone: z.string().default('America/Mexico_City'),
  honorees: z.array(DraftHonoreeSchema).max(2).default([]),
  theme: ThemeOverrideSchema.default({ themeId: 'classic-elegance' }),
  blocksOrder: z.array(BlockStateSchema).default([]),
  blockData: DraftBlockDataSchema.default({}),
  webhooks: WebhookConfigSchema.default({
    enabled: false,
    secretHeaderName: 'x-invitapp-signature',
  }),
  seo: z
    .object({
      ogTitle: DraftString,
      ogDescription: DraftString,
      ogImageUrl: DraftUrl,
    })
    .default({}),
});

/**
 * EventPublishSchema: strictly validates base fields + ONLY active blocks (`enabled: true`)
 * allowed in AVAILABLE_BLOCK_KEYS.
 */
export const EventPublishSchema = EventDraftSchema.extend({
  title: z.string().min(1, 'Event title is required').max(120),
  eventDate: z.string().datetime('Event date must be a valid ISO 8601 datetime'),
  honorees: z.array(HonoreeSchema).min(1, 'At least one honoree is required').max(2),
}).superRefine((event, ctx) => {
  const activeBlocks = event.blocksOrder.filter((b) => b.enabled);
  if (activeBlocks.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['blocksOrder'],
      message: 'At least one active block is required to publish the event.',
    });
    return;
  }

  for (const block of activeBlocks) {
    if (!(AVAILABLE_BLOCK_KEYS as readonly string[]).includes(block.key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['blocksOrder'],
        message: `Block "${block.key}" is not enabled in the current release.`,
      });
      continue;
    }

    const schema = BlockDataSchemas[block.key as BlockKey];
    const result = schema.safeParse(event.blockData[block.key]);
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({
          ...issue,
          path: ['blockData', block.key, ...issue.path],
        });
      }
    }
  }
});

/**
 * EventPublicViewSchema: safe projection for the guest browser.
 * Excludes webhooks, internal fields, and disabled blocks.
 */
export const EventPublicViewSchema = z.object({
  slug: z.string(),
  eventType: EventTypeSchema,
  title: z.string(),
  eventDate: z.string(),
  timezone: z.string(),
  honorees: z.array(DraftHonoreeSchema),
  theme: ThemeOverrideSchema,
  blocksOrder: z.array(BlockStateSchema.extend({ enabled: z.literal(true) })),
  blockData: DraftBlockDataSchema,
  seo: z.object({
    ogTitle: z.string().optional(),
    ogDescription: z.string().optional(),
    ogImageUrl: z.string().optional(),
  }),
});

export type EventDraft = z.infer<typeof EventDraftSchema>;
export type EventDraftInput = z.input<typeof EventDraftSchema>;
export type EventPublicView = z.infer<typeof EventPublicViewSchema>;
export type ThemeOverride = z.infer<typeof ThemeOverrideSchema>;
export type BlockState = z.infer<typeof BlockStateSchema>;
