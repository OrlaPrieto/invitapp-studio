import { z } from 'zod';

export const GuestRsvpStatusSchema = z.enum(['pending', 'confirmed', 'declined']);
export type GuestRsvpStatus = z.infer<typeof GuestRsvpStatusSchema>;

export const GuestCreateSchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().max(30).optional(),
  maxPasses: z.number().int().min(1).max(15).default(2),
  partyMembers: z.array(z.string().min(1).max(80)).max(15).default([]),
  tableName: z.string().max(50).optional(),
});

export const GuestPublicViewSchema = z.object({
  token: z.string(),
  name: z.string(),
  maxPasses: z.number().int().min(1),
  confirmedPasses: z.number().int().min(0),
  partyMembers: z.array(z.string()),
  attendingMembers: z.array(z.string()),
  rsvpStatus: GuestRsvpStatusSchema,
  dietaryNotes: z.string().optional(),
  tableName: z.string().optional(),
  qrCodeToken: z.string().optional(),
});

export type GuestCreateInput = z.infer<typeof GuestCreateSchema>;
export type GuestPublicView = z.infer<typeof GuestPublicViewSchema>;
