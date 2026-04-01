-- Seed card_designs with 12 sample designs

insert into card_designs (name, price_cents, tags, image_url, description, is_3d) values
  ('Garden Bloom', 750, '{"floral","classic"}', '/cards/garden-bloom.jpg', 'A lush watercolor garden arrangement with hand-lettered birthday wishes.', false),
  ('Wildflower Press', 850, '{"floral","modern"}', '/cards/wildflower-press.jpg', 'Pressed wildflower motifs on cream stock with gold foil accents.', false),
  ('Clean Slate', 550, '{"minimal","modern"}', '/cards/clean-slate.jpg', 'Minimalist white card with a single embossed line and clean sans-serif type.', false),
  ('Mono Grid', 650, '{"minimal","modern"}', '/cards/mono-grid.jpg', 'Grid-based geometric layout in black and white with subtle texture.', false),
  ('Neon Burst', 800, '{"bold","modern"}', '/cards/neon-burst.jpg', 'Electric neon gradients on matte black stock. Impossible to miss.', false),
  ('Pop Art Party', 900, '{"bold","retro"}', '/cards/pop-art-party.jpg', 'Roy Lichtenstein-inspired dots and speech bubbles. POW!', false),
  ('Retro Diner', 750, '{"retro","classic"}', '/cards/retro-diner.jpg', '1950s diner aesthetic with cherry red and cream color palette.', false),
  ('Timeless Script', 650, '{"classic","premium"}', '/cards/timeless-script.jpg', 'Elegant copperplate script on heavyweight cotton stock.', false),
  ('Botanical Pop-up', 1100, '{"floral","premium","3d"}', '/cards/botanical-popup.jpg', 'A stunning 3D pop-up garden that springs to life when opened. Paperfold signature piece.', true),
  ('Cityscape Pop-up', 1200, '{"modern","premium","3d"}', '/cards/cityscape-popup.jpg', 'Intricate paper-cut skyline that rises from the card. Architecture meets art.', true),
  ('Butterfly Garden Pop-up', 1050, '{"floral","3d"}', '/cards/butterfly-popup.jpg', '3D butterflies flutter above a paper flower meadow. Pure magic.', true),
  ('Cake Tower Pop-up', 950, '{"bold","3d"}', '/cards/cake-popup.jpg', 'A three-tier birthday cake pops up with candles and confetti details.', true);
