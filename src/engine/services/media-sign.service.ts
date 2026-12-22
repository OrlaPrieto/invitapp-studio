import { createHash, createHmac, randomUUID } from 'node:crypto';
import type { UploadSignRequest } from '@/engine/schemas/upload.schema';

export type SignedUploadPayload =
  | {
      provider: 'cloudinary';
      uploadUrl: string;
      method: 'POST';
      fields: {
        api_key: string;
        timestamp: string;
        folder: string;
        public_id: string;
        signature: string;
      };
    }
  | {
      provider: 'r2';
      uploadUrl: string;
      method: 'PUT';
      publicUrl: string;
      headers: Record<string, string>;
    };

function sanitizeExtension(mimeType: string): string {
  const map: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'audio/mpeg': 'mp3',
    'audio/webm': 'webm',
    'audio/mp4': 'm4a',
    'audio/ogg': 'ogg',
  };
  return map[mimeType] ?? 'bin';
}

function hmacSha256(key: Buffer | string, message: string): Buffer {
  return createHmac('sha256', key).update(message).digest();
}

function sha256Hex(message: string): string {
  return createHash('sha256').update(message).digest('hex');
}

export function createSignedDirectUpload(request: UploadSignRequest): SignedUploadPayload {
  const provider = (process.env.MEDIA_PROVIDER ?? 'cloudinary').toLowerCase();
  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER ?? 'invitapp-studio';
  const ext = sanitizeExtension(request.mimeType);
  const objectId = `${request.purpose}_${randomUUID()}`;

  if (provider === 'r2') {
    const accountId = process.env.R2_ACCOUNT_ID ?? 'demo-account';
    const accessKeyId = process.env.R2_ACCESS_KEY_ID ?? 'demo-access-key';
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY ?? 'demo-secret-key';
    const bucket = process.env.R2_BUCKET_NAME ?? 'invitapp-media';
    const publicBase = (process.env.R2_PUBLIC_BASE_URL ?? `https://${bucket}.r2.dev`).replace(/\/$/, '');

    const objectKey = `${folder}/${objectId}.${ext}`;
    const host = `${accountId}.r2.cloudflarestorage.com`;
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.slice(0, 8);
    const region = 'auto';
    const service = 's3';
    const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

    const queryParams = new URLSearchParams({
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': `${accessKeyId}/${credentialScope}`,
      'X-Amz-Date': amzDate,
      'X-Amz-Expires': '300',
      'X-Amz-SignedHeaders': 'host',
    });
    const canonicalQuery = Array.from(queryParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');

    const canonicalRequest = [
      'PUT',
      `/${bucket}/${objectKey}`,
      canonicalQuery,
      `host:${host}\n`,
      'host',
      'UNSIGNED-PAYLOAD',
    ].join('\n');

    const stringToSign = [
      'AWS4-HMAC-SHA256',
      amzDate,
      credentialScope,
      sha256Hex(canonicalRequest),
    ].join('\n');

    const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
    const kRegion = hmacSha256(kDate, region);
    const kService = hmacSha256(kRegion, service);
    const kSigning = hmacSha256(kService, 'aws4_request');
    const signature = hmacSha256(kSigning, stringToSign).toString('hex');

    return {
      provider: 'r2',
      uploadUrl: `https://${host}/${bucket}/${objectKey}?${canonicalQuery}&X-Amz-Signature=${signature}`,
      method: 'PUT',
      publicUrl: `${publicBase}/${objectKey}`,
      headers: {
        'Content-Type': request.mimeType,
      },
    };
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? 'demo-cloud';
  const apiKey = process.env.CLOUDINARY_API_KEY ?? 'demo-key';
  const apiSecret = process.env.CLOUDINARY_API_SECRET ?? 'demo-secret';
  const timestamp = String(Math.floor(Date.now() / 1000));
  const resourceType = request.purpose === 'audio' ? 'video' : 'image';

  const toSign = `folder=${folder}&public_id=${objectId}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash('sha1').update(toSign).digest('hex');

  return {
    provider: 'cloudinary',
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    method: 'POST',
    fields: {
      api_key: apiKey,
      timestamp,
      folder,
      public_id: objectId,
      signature,
    },
  };
}
