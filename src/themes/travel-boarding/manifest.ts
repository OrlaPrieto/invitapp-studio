import type { ThemeManifest } from '@/themes/types';

export const travelBoardingManifest: ThemeManifest = {
  id: 'travel-boarding',
  name: { es: 'Viajes & Boarding Pass', en: 'Travel & Boarding Pass' },
  description: {
    es: 'Invitación inspirada en aerolíneas boutique: pase de abordar táctil, pasaporte con sellos, tablero de salidas y check-in online.',
    en: 'Boutique airline invitation theme featuring a tactile boarding pass, passport stamps, departure board, and online check-in.',
  },
  version: '1.0.0',
  category: 'travel',
  supportedEventTypes: ['wedding', 'quinceanera', 'other'],
  previewImageUrl: '/themes/travel-boarding-preview.png',
  defaultTokens: {
    '--bg-primary': '#f7f3eb',
    '--surface': '#ffffff',
    '--surface-elevated': '#efe8dc',
    '--text-primary': '#1c1c1c',
    '--text-muted': '#5d5a54',
    '--accent': '#1e3a5f',
    '--accent-secondary': '#c5a059',
    '--border': '#dfd5c3',
    '--font-display': '"Playfair Display", Georgia, "Times New Roman", serif',
    '--font-body': '"Inter", system-ui, -apple-system, sans-serif',
    '--radius': '16px',
  },
  editableColors: [
    { token: '--accent', label: { es: 'Azul aerolínea', en: 'Airline Navy' }, defaultValue: '#1e3a5f' },
    { token: '--accent-secondary', label: { es: 'Dorado champaña', en: 'Champagne Gold' }, defaultValue: '#c5a059' },
    { token: '--bg-primary', label: { es: 'Papel crema', en: 'Parchment Cream' }, defaultValue: '#f7f3eb' },
    { token: '--surface', label: { es: 'Tarjetas', en: 'Card Surface' }, defaultValue: '#ffffff' },
    { token: '--text-primary', label: { es: 'Texto tinta', en: 'Ink Text' }, defaultValue: '#1c1c1c' },
  ],
  fontPresets: [
    {
      id: 'playfair-inter',
      label: 'Playfair Display / Inter',
      displayFont: '"Playfair Display", Georgia, serif',
      bodyFont: '"Inter", system-ui, sans-serif',
    },
    {
      id: 'editorial-mono',
      label: 'Georgia / System Sans',
      displayFont: 'Georgia, serif',
      bodyFont: 'ui-sans-serif, system-ui, sans-serif',
    },
  ],
  audioPresets: [
    {
      id: 'acoustic-lounge',
      label: { es: 'Lounge Acústico (opcional)', en: 'Acoustic Lounge (optional)' },
      url: '',
    },
  ],
  blockLabels: {
    hero: {
      title: { es: 'Boarding Pass', en: 'Boarding Pass' },
      subtitle: { es: 'Pase de abordar interactivo', en: 'Interactive boarding pass cover' },
    },
    hosts: {
      title: { es: 'Pasaporte & Destino', en: 'Passport & Destination' },
      subtitle: { es: 'Sellos, historia y código de vestimenta', en: 'Stamps, story, and dress code' },
    },
    countdown: {
      title: { es: 'Cuenta Regresiva', en: 'Countdown' },
      subtitle: { es: 'Tiempo restante para el despegue', en: 'Time remaining until takeoff' },
    },
    gallery: {
      title: { es: 'Postales del Viaje', en: 'Travel Postcards' },
      subtitle: { es: 'Galería fotográfica con visor', en: 'Photo gallery with lightbox' },
    },
    itinerary: {
      title: { es: 'Tablero de Salidas', en: 'Departure Board' },
      subtitle: { es: 'Horarios de vuelo e itinerario', en: 'Flight schedule & itinerary' },
    },
    rsvp: {
      title: { es: 'Check-in Online', en: 'Online Check-in' },
      subtitle: { es: 'Confirmación de asientos y menú', en: 'Seat confirmation & menu notes' },
    },
    gifts: {
      title: { es: 'Fondo de Luna de Miel', en: 'Honeymoon Fund' },
      subtitle: { es: 'Mesa de regalos · Regalar millas', en: 'Gift registry · Gift miles' },
    },
    music: {
      title: { es: 'Playlist de Vuelo', en: 'In-Flight Playlist' },
      subtitle: { es: 'Sugerencias de música para el DJ', en: 'DJ song suggestions' },
    },
    guestbook: {
      title: { es: 'Bitácora de Viaje', en: 'Travel Log' },
      subtitle: { es: 'Libro de firmas con moderación', en: 'Guestbook with moderation' },
    },
    hotels: {
      title: { es: 'Guía de Viaje & Hoteles', en: 'Travel Guide & Hotels' },
      subtitle: { es: 'Hospedaje recomendado en el destino', en: 'Recommended destination stays' },
    },
  },
  defaultEnabledBlocks: [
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
