'use client';

import { useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { SignedUploadPayload } from '@/engine/services/media-sign.service';

interface PhotoUploaderProps {
  label: string;
  value?: string;
  onChange: (url: string) => void;
}

export function PhotoUploader({ label, value, onChange }: PhotoUploaderProps) {
  const { locale } = useI18n();
  const isEs = locale === 'es';
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const signRes = await fetch('/api/upload/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose: 'image',
          mimeType: file.type || 'image/jpeg',
          bytes: file.size,
          fileName: file.name,
        }),
      });

      const signed = (await signRes.json()) as SignedUploadPayload & { error?: string };
      if (!signRes.ok) {
        setError(signed.error ?? (isEs ? 'No se pudo firmar la subida.' : 'Failed to sign upload.'));
        return;
      }

      if (signed.provider === 'r2') {
        const putRes = await fetch(signed.uploadUrl, {
          method: 'PUT',
          headers: signed.headers,
          body: file,
        });
        if (!putRes.ok) {
          setError(isEs ? 'Error al subir la foto a R2.' : 'Failed to upload photo to R2.');
          return;
        }
        onChange(signed.publicUrl);
        return;
      }

      const form = new FormData();
      form.append('file', file);
      form.append('api_key', signed.fields.api_key);
      form.append('timestamp', signed.fields.timestamp);
      form.append('folder', signed.fields.folder);
      form.append('public_id', signed.fields.public_id);
      form.append('signature', signed.fields.signature);

      const uploadRes = await fetch(signed.uploadUrl, {
        method: 'POST',
        body: form,
      });
      const uploaded = (await uploadRes.json()) as { secure_url?: string };
      if (!uploadRes.ok || !uploaded.secure_url) {
        setError(
          isEs
            ? 'Configura Cloudinary/R2 en .env.local para subir archivos, o pega una URL directa abajo.'
            : 'Configure Cloudinary/R2 in .env.local to upload files, or paste a direct URL below.'
        );
        return;
      }

      onChange(uploaded.secure_url);
    } catch {
      setError(
        isEs
          ? 'No se pudo subir el archivo. Puedes pegar una URL directa de la fotógrafa.'
          : 'Upload failed. You can paste a direct photo URL.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:underline"
          >
            <Trash2 className="h-3 w-3" />
            {isEs ? 'Quitar' : 'Remove'}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {value && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={value}
            alt={label}
            className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
          />
        )}

        <div className="flex-1 space-y-2">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5 text-indigo-600" />
            )}
            <span>
              {uploading
                ? isEs
                  ? 'Subiendo foto...'
                  : 'Uploading photo...'
                : isEs
                  ? 'Subir foto (JPG/PNG/WebP)'
                  : 'Upload photo (JPG/PNG/WebP)'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={handleFileSelect}
              className="sr-only"
            />
          </label>

          <input
            type="url"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              isEs
                ? 'O pega la URL directa de la foto (https://...)'
                : 'Or paste a direct photo URL (https://...)'
            }
            className="min-h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
          />
        </div>
      </div>

      {error && <p className="text-[11px] text-amber-700">{error}</p>}
    </div>
  );
}
