import { createHmac } from 'node:crypto';

export interface RsvpWebhookPayload {
  event: 'rsvp.updated';
  timestamp: string;
  data: {
    eventId: string;
    slug: string;
    eventTitle: string;
    guestName: string;
    guestToken: string;
    status: 'confirmed' | 'declined';
    confirmedPasses: number;
    attendingMembers: string[];
    dietaryNotes?: string;
    qrCodeToken?: string;
  };
}

export interface WebhookDispatchResult {
  delivered: boolean;
  statusCode?: number;
  error?: string;
}

function getWebhookSecret(): string {
  return process.env.WEBHOOK_SIGNING_SECRET || 'dev-only-invitapp-webhook-secret';
}

export function signWebhookPayload(rawBody: string): string {
  return `sha256=${createHmac('sha256', getWebhookSecret()).update(rawBody).digest('hex')}`;
}

export async function dispatchSignedWebhook(params: {
  url: string;
  secretHeaderName?: string;
  payload: RsvpWebhookPayload;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}): Promise<WebhookDispatchResult> {
  const rawBody = JSON.stringify(params.payload);
  const signature = signWebhookPayload(rawBody);
  const headerName = params.secretHeaderName?.trim() || 'x-invitapp-signature';
  const fetchFn = params.fetchImpl ?? fetch;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 5000);

  try {
    const response = await fetchFn(params.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [headerName]: signature,
      },
      body: rawBody,
      signal: controller.signal,
    });
    return {
      delivered: response.ok,
      statusCode: response.status,
      error: response.ok ? undefined : `HTTP ${response.status}`,
    };
  } catch (err) {
    return {
      delivered: false,
      error: err instanceof Error ? err.message : 'Failed to deliver webhook',
    };
  } finally {
    clearTimeout(timer);
  }
}
