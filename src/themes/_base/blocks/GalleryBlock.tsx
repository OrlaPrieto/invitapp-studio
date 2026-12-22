'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useI18n } from '@/engine/i18n/I18nProvider';
import type { BlockPropsMap } from '@/themes/types';

export function BaseGalleryBlock({ title, data }: BlockPropsMap['gallery']) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const photos = (data.photos ?? []).filter((p) => Boolean(p.url));
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  function showPrev() {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
  }

  function showNext() {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
  }

  return (
    <section
      id="block-gallery"
      className="mt-6 rounded-[var(--radius)] border px-5 py-8"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      <p
        className="text-center text-[11px] font-medium uppercase tracking-[0.26em]"
        style={{ color: 'var(--accent)' }}
      >
        {t.invitation.galleryEyebrow}
      </p>
      <h2
        className="mt-2 text-center text-3xl font-normal"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h2>
      {data.subtitle && (
        <p className="mt-2 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          {data.subtitle}
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-2.5">
        {photos.map((photo, idx) => {
          const isWide =
            data.layout !== 'masonry' && (idx === 0 || (idx === photos.length - 1 && photos.length % 2 === 0));
          return (
            <motion.button
              key={photo.id || idx}
              type="button"
              whileHover={reducedMotion ? undefined : { scale: 1.015 }}
              whileTap={reducedMotion ? undefined : { scale: 0.985 }}
              onClick={() => setActiveIndex(idx)}
              className={`group relative overflow-hidden rounded-[var(--radius)] border text-left ${
                isWide ? 'col-span-2 aspect-[4/3]' : 'aspect-[3/4]'
              }`}
              style={{ borderColor: 'var(--border)' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.caption || title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {photo.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-3 pb-2.5 pt-6 text-[11px] text-white">
                  {photo.caption}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Fullscreen tactile Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
            onClick={() => setActiveIndex(null)}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label={t.invitation.closeLightbox}
              className="fixed top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              className="relative flex max-h-[82dvh] w-full max-w-md items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label={t.invitation.previousPhoto}
                  className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || title}
                className="max-h-[78dvh] w-full rounded-xl object-contain"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label={t.invitation.nextPhoto}
                  className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {activePhoto.caption && (
              <p className="mt-3 text-center text-xs text-white/85">{activePhoto.caption}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
