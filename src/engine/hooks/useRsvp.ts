'use client';

import { useCallback } from 'react';
import type {
  RsvpSubmissionInput,
  RsvpSubmissionResult,
} from '@/engine/schemas/rsvp.schema';

export function useRsvp(isPreviewMode: boolean) {
  const submitRsvp = useCallback(
    async (payload: RsvpSubmissionInput): Promise<RsvpSubmissionResult> => {
      if (isPreviewMode) {
        return {
          ok: true,
          status: payload.status,
          confirmedPasses: payload.status === 'declined' ? 0 : payload.confirmedPasses,
        };
      }

      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as Partial<RsvpSubmissionResult> & { error?: string };
      if (!response.ok || !body.ok) {
        throw new Error(body.error ?? 'No se pudo guardar tu confirmación.');
      }

      return {
        ok: true,
        status: body.status ?? payload.status,
        confirmedPasses: body.confirmedPasses ?? payload.confirmedPasses,
        qrCodeToken: body.qrCodeToken,
      };
    },
    [isPreviewMode]
  );

  return { submitRsvp };
}
