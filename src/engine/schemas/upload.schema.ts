import { z } from 'zod';

export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_AUDIO_MIMES = ['audio/mpeg', 'audio/webm', 'audio/mp4', 'audio/ogg'] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

export const UploadSignRequestSchema = z
  .object({
    purpose: z.enum(['image', 'audio']),
    mimeType: z.string().min(3).max(80),
    bytes: z.number().int().positive(),
    fileName: z.string().min(1).max(120).optional(),
    guestToken: z.string().min(4).max(120).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.purpose === 'image') {
      if (!(ALLOWED_IMAGE_MIMES as readonly string[]).includes(val.mimeType)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['mimeType'],
          message: 'Unsupported image type. Use JPEG, PNG, or WebP.',
        });
      }
      if (val.bytes > MAX_IMAGE_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bytes'],
          message: 'Image exceeds the 5 MB limit.',
        });
      }
    } else {
      if (!(ALLOWED_AUDIO_MIMES as readonly string[]).includes(val.mimeType)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['mimeType'],
          message: 'Unsupported audio type. Use MP3, WebM, MP4, or OGG.',
        });
      }
      if (val.bytes > MAX_AUDIO_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bytes'],
          message: 'Audio exceeds the 10 MB limit.',
        });
      }
    }
  });

export type UploadSignRequest = z.infer<typeof UploadSignRequestSchema>;
