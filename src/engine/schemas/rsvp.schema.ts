import { z } from 'zod';

export const RsvpSubmissionSchema = z.object({
  slug: z.string().min(3).max(80),
  guestToken: z.string().min(4).max(120),
  status: z.enum(['confirmed', 'declined']),
  confirmedPasses: z.number().int().min(0).max(15),
  attendingMembers: z.array(z.string().min(1).max(80)).max(15).default([]),
  dietaryNotes: z.string().max(300).optional(),
});

export const RsvpSubmissionResultSchema = z.object({
  ok: z.literal(true),
  status: z.enum(['confirmed', 'declined']),
  confirmedPasses: z.number().int().min(0),
  qrCodeToken: z.string().optional(),
});

export type RsvpSubmissionInput = z.infer<typeof RsvpSubmissionSchema>;
export type RsvpSubmissionResult = z.infer<typeof RsvpSubmissionResultSchema>;
