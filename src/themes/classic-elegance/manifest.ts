import type { ThemeManifest } from '@/themes/types';

export const classicEleganceManifest: ThemeManifest = {
  id: 'classic-elegance',
  name: { es: 'Clásico Editorial', en: 'Classic Editorial' },
  description: {
    es: 'Diseño sobrio y atemporal para bodas y XV años, con tipografía serif editorial, espacio negativo equilibrado y acentos cálidos.',
    en: 'Timeless, understated editorial design for weddings and Sweet 15 celebrations, with display serif typography and warm accents.',
  },
  version: '1.0.0',
  category: 'classic',
  supportedEventTypes: ['wedding', 'quinceanera', 'other'],
  previewImageUrl: '/themes/classic-elegance-preview.png',
  defaultTokens: {
    '--bg-primary': '#faf7f2',
    '--surface': '#ffffff',
    '--surface-elevated': '#f4eee6',
    '--text-primary': '#1f1d1b',
    '--text-muted': '#6b635b',
    '--accent': '#9e7f47',
    '--accent-secondary': '#4f6250',
    '--border': '#e4dbce',
    '--font-display': '"Cormorant Garamond", Georgia, "Times New Roman", serif',
    '--font-body': '"Inter", system-ui, -apple-system, sans-serif',
    '--radius': '14px',
  },
  editableColors: [
    { token: '--accent', label: { es: 'Acento principal', en: 'Primary Accent' }, defaultValue: '#9e7f47' },
    { token: '--accent-secondary', label: { es: 'Acento secundario', en: 'Secondary Accent' }, defaultValue: '#4f6250' },
    { token: '--bg-primary', label: { es: 'Fondo marfil', en: 'Ivory Background' }, defaultValue: '#faf7f2' },
    { token: '--surface', label: { es: 'Tarjetas', en: 'Card Surface' }, defaultValue: '#ffffff' },
    { token: '--text-primary', label: { es: 'Texto principal', en: 'Primary Text' }, defaultValue: '#1f1d1b' },
  ],
  fontPresets: [
    {
      id: 'cormorant-inter',
      label: 'Cormorant Garamond / Inter',
      displayFont: '"Cormorant Garamond", Georgia, serif',
      bodyFont: '"Inter", system-ui, sans-serif',
    },
    {
      id: 'playfair-sans',
      label: 'Playfair Display / Plus Jakarta Sans',
      displayFont: '"Playfair Display", Georgia, serif',
      bodyFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    },
  ],
  audioPresets: [
    {
      id: 'acoustic-waltz',
      label: { es: 'Vals Acústico (opcional)', en: 'Acoustic Waltz (optional)' },
      url: '',
    },
  ],
  blockLabels: {
    hero: {
      title: { es: 'Portada Editorial', en: 'Editorial Cover' },
      subtitle: { es: 'Bienvenida clásica con monograma', en: 'Classic welcome screen with monogram' },
    },
    hosts: {
      title: { es: 'Protagonistas e Historia', en: 'Honorees & Story' },
      subtitle: { es: 'Semblanza, historia y etiqueta', en: 'Bio, story, and dress code' },
    },
    countdown: {
      title: { es: 'Cuenta Regresiva', en: 'Countdown' },
      subtitle: { es: 'Contador editorial hacia el gran día', en: 'Editorial countdown to the big day' },
    },
    gallery: {
      title: { es: 'Sesión Fotográfica', en: 'Editorial Gallery' },
      subtitle: { es: 'Galería de fotos en alta resolución con visor', en: 'High-res photo gallery with lightbox' },
    },
    itinerary: {
      title: { es: 'Itinerario del Evento', en: 'Event Schedule' },
      subtitle: { es: 'Horarios, sedes, mapa y calendario', en: 'Times, venues, map, and calendar' },
    },
    rsvp: {
      title: { es: 'Confirmación RSVP', en: 'RSVP Confirmation' },
      subtitle: { es: 'Pases asignados y restricciones', en: 'Assigned passes and dietary notes' },
    },
    gifts: {
      title: { es: 'Mesa de Regalos', en: 'Gift Registry' },
      subtitle: { es: 'Tiendas y transferencia', en: 'Registries and bank transfer' },
    },
    music: {
      title: { es: 'Música para el DJ', en: 'DJ Song Requests' },
      subtitle: { es: 'Sugerencias para la pista de baile', en: 'Music suggestions for the dance floor' },
    },
    guestbook: {
      title: { es: 'Libro de Firmas', en: 'Guestbook' },
      subtitle: { es: 'Mensajes y notas de voz con moderación', en: 'Messages and voice notes with moderation' },
    },
    hotels: {
      title: { es: 'Hoteles Recomendados', en: 'Recommended Hotels' },
      subtitle: { es: 'Hospedaje y guía local', en: 'Accommodations and local travel guide' },
    },
  },
  defaultEnabledBlocks: ['hero', 'hosts', 'countdown', 'gallery', 'itinerary', 'rsvp'],
  defaultBlockOrder: [
    'hero',
    'hosts',
    'countdown',
    'gallery',
    'itinerary',
    'rsvp',
    'gifts',
    'music',
    'guestbook',
    'hotels',
  ],
  capabilities: {
    supportsAudio: true,
    supportsEventDayMode: true,
    hasInteractiveIntro: true,
  },
};
