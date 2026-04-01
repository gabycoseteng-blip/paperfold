import { CardDesign } from './types';

// Local card designs data (mirrors Supabase seed for offline/localStorage usage)
export const CARD_DESIGNS: CardDesign[] = [
  { id: 'cd-01', name: 'Garden Bloom', price_cents: 750, tags: ['floral', 'classic'], image_url: '/cards/garden-bloom.jpg', description: 'A lush watercolor garden arrangement with hand-lettered birthday wishes.', is_3d: false },
  { id: 'cd-02', name: 'Wildflower Press', price_cents: 850, tags: ['floral', 'modern'], image_url: '/cards/wildflower-press.jpg', description: 'Pressed wildflower motifs on cream stock with gold foil accents.', is_3d: false },
  { id: 'cd-03', name: 'Clean Slate', price_cents: 550, tags: ['minimal', 'modern'], image_url: '/cards/clean-slate.jpg', description: 'Minimalist white card with a single embossed line and clean sans-serif type.', is_3d: false },
  { id: 'cd-04', name: 'Mono Grid', price_cents: 650, tags: ['minimal', 'modern'], image_url: '/cards/mono-grid.jpg', description: 'Grid-based geometric layout in black and white with subtle texture.', is_3d: false },
  { id: 'cd-05', name: 'Neon Burst', price_cents: 800, tags: ['bold', 'modern'], image_url: '/cards/neon-burst.jpg', description: 'Electric neon gradients on matte black stock. Impossible to miss.', is_3d: false },
  { id: 'cd-06', name: 'Pop Art Party', price_cents: 900, tags: ['bold', 'retro'], image_url: '/cards/pop-art-party.jpg', description: 'Roy Lichtenstein-inspired dots and speech bubbles. POW!', is_3d: false },
  { id: 'cd-07', name: 'Retro Diner', price_cents: 750, tags: ['retro', 'classic'], image_url: '/cards/retro-diner.jpg', description: '1950s diner aesthetic with cherry red and cream color palette.', is_3d: false },
  { id: 'cd-08', name: 'Timeless Script', price_cents: 650, tags: ['classic', 'premium'], image_url: '/cards/timeless-script.jpg', description: 'Elegant copperplate script on heavyweight cotton stock.', is_3d: false },
  { id: 'cd-09', name: 'Botanical Pop-up', price_cents: 1100, tags: ['floral', 'premium', '3d'], image_url: '/cards/botanical-popup.jpg', description: 'A stunning 3D pop-up garden that springs to life when opened. Paperfold signature piece.', is_3d: true },
  { id: 'cd-10', name: 'Cityscape Pop-up', price_cents: 1200, tags: ['modern', 'premium', '3d'], image_url: '/cards/cityscape-popup.jpg', description: 'Intricate paper-cut skyline that rises from the card. Architecture meets art.', is_3d: true },
  { id: 'cd-11', name: 'Butterfly Garden Pop-up', price_cents: 1050, tags: ['floral', '3d'], image_url: '/cards/butterfly-popup.jpg', description: '3D butterflies flutter above a paper flower meadow. Pure magic.', is_3d: true },
  { id: 'cd-12', name: 'Cake Tower Pop-up', price_cents: 950, tags: ['bold', '3d'], image_url: '/cards/cake-popup.jpg', description: 'A three-tier birthday cake pops up with candles and confetti details.', is_3d: true },
];

export const CATEGORIES = ['all', 'floral', 'minimal', 'bold', 'modern', 'retro', 'classic', 'premium', '3d'] as const;
export type Category = typeof CATEGORIES[number];
