import type { AgeGroup, Badge, CategorySlug, Interest, Product, Review, Tint } from './types.js';

/* Demo catalogue. Names, prices, ratings and stock are placeholders until GJ01 TOYS supplies its real range. */

export interface Category { slug: CategorySlug; name: string; short: string; blurb: string; tint: Tint; hero: string }

export const CATEGORIES: Category[] = [
  { slug: 'educational', name: 'Educational Toys', short: 'Educational', blurb: 'Counting, stacking and first tunes', tint: 'sun', hero: 'bead-counting-abacus' },
  { slug: 'building-blocks', name: 'Building Blocks', short: 'Blocks', blurb: 'Castles, towns and tall ideas', tint: 'sky', hero: 'little-builder-castle' },
  { slug: 'soft-toys', name: 'Soft Toys & Teddy Bears', short: 'Soft Toys', blurb: 'Huggable friends for every nap', tint: 'coral', hero: 'barney-the-teddy' },
  { slug: 'remote-control', name: 'Remote Control Toys', short: 'Remote Control', blurb: 'Zoom, climb, hover and honk', tint: 'teal', hero: 'ahmedabad-auto' },
  { slug: 'baby', name: 'Baby Toys', short: 'Baby', blurb: 'Gentle first things to hold', tint: 'orange', hero: 'splashy-the-duck' },
  { slug: 'outdoor', name: 'Outdoor Toys', short: 'Outdoor', blurb: 'Terrace, park and gully games', tint: 'lime', hero: 'uttarayan-patang-set' },
  { slug: 'puzzles-games', name: 'Puzzles & Games', short: 'Puzzles', blurb: 'Family nights and busy minds', tint: 'teal', hero: 'twist-and-turn-cube' },
  { slug: 'creative-art', name: 'Creative & Art Toys', short: 'Creative', blurb: 'Paint, squish, scribble, repeat', tint: 'coral', hero: 'little-picasso-paint-set' },
];

export const BRANDS = ['GJ01 Originals', 'Lakdi Lab', 'Rui Friends', 'Zoom Garage', 'Rang Studio'] as const;
export const AGE_GROUPS: { id: AgeGroup; label: string }[] = [
  { id: '0-1', label: '0 to 1 year' }, { id: '1-3', label: '1 to 3 years' }, { id: '3-5', label: '3 to 5 years' }, { id: '5-8', label: '5 to 8 years' }, { id: '8+', label: '8 years and up' },
];

type Seed = [
  slug: string, name: string, category: CategorySlug, brand: (typeof BRANDS)[number], price: number, mrp: number, rating: number, reviews: number,
  ages: AgeGroup[], ageLabel: string, stock: number, badges: Badge[], interests: Interest[], tint: Tint, spin: 0 | 1,
  tagline: string, description: string, highlights: string[], material: string, size: string, extra: Record<string, string>,
];

const S: Seed[] = [
  ['ahmedabad-auto', 'Ahmedabad Auto', 'remote-control', 'GJ01 Originals', 1499, 1899, 4.9, 214, ['3-5', '5-8'], '3 years and up', 24, ['Bestseller', 'Sale'], ['pretend', 'outdoor'], 'sun', 1,
    'Our GJ 01 mascot, honk included', 'The little green-and-yellow auto that gave us our name. Steer it round the sofa, load the back seat with passengers and take every corner with a proper Ahmedabad honk.',
    ['Two-speed remote with easy thumb grips', 'Open cabin fits small figures', 'Soft bumper that is kind to furniture', 'Working headlight and horn'], 'ABS plastic, soft rubber tyres', '24 × 13 × 20 cm', { Batteries: '3 × AA in auto, 2 × AA in remote (not included)', Range: 'Up to 15 m' }],
  ['little-builder-castle', 'Little Builder Castle', 'building-blocks', 'Lakdi Lab', 1299, 1299, 4.8, 186, ['3-5', '5-8'], '3 years and up', 31, ['Bestseller'], ['creative', 'learning'], 'sky', 1,
    'Thirty-two blocks, endless kingdoms', 'Arches, pillars, towers and roofs cut so they balance beautifully. Build the castle on the box once, then knock it down and build the one in your head.',
    ['32 smooth, chunky pieces', 'Rounded edges for small hands', 'Water-based colours', 'Cotton storage bag'], 'Beech wood, water-based paint', 'Castle 42 × 10 × 38 cm', { Pieces: '32' }],
  ['barney-the-teddy', 'Barney the Teddy', 'soft-toys', 'Rui Friends', 899, 1099, 4.9, 322, ['0-1', '1-3', '3-5'], 'All ages', 48, ['Bestseller', 'Sale'], ['pretend'], 'coral', 0,
    'Professional hugger, part-time pillow', 'Deep, cuddly fur and a bow tie he refuses to take off. Barney is just the right size to share a pillow, a secret or the last biscuit.',
    ['Extra-soft, long-pile fur', 'Embroidered smile', 'Machine washable on gentle', 'Weighted base so he sits up'], 'Polyester plush, recycled fibre fill', '34 cm seated', { Care: 'Gentle machine wash, air dry' }],
  ['turbo-01-race-car', 'Turbo 01 Race Car', 'remote-control', 'Zoom Garage', 1799, 2299, 4.7, 158, ['5-8', '8+'], '6 years and up', 12, ['Sale'], ['outdoor'], 'coral', 1,
    'First on the grid, last to bed', 'Low, quick and very red. Turbo 01 has grippy slicks for smooth floors and a driver who never blinks at a hairpin bend.',
    ['Proportional steering', 'Rechargeable battery pack', 'Grippy wide rear tyres', 'Spare front wing in the box'], 'ABS plastic, rubber', '32 × 16 × 11 cm', { Batteries: 'Rechargeable pack and USB cable included', 'Run time': 'About 25 minutes' }],
  ['dino-dash-plush', 'Dino Dash', 'soft-toys', 'Rui Friends', 749, 749, 4.8, 141, ['1-3', '3-5'], '12 months and up', 37, ['New'], ['pretend'], 'lime', 0,
    'Big feet, bigger heart', 'A T. rex who would rather hold your hand. Dino Dash has a round tummy for leaning on and soft orange spikes that are very good for fidgeting.',
    ['Velvety short-pile fabric', 'Soft felt spikes', 'Stands on his own two feet', 'Machine washable'], 'Polyester velboa, fibre fill', '30 cm tall', { Care: 'Gentle machine wash, air dry' }],
  ['rainbow-ring-stacker', 'Rainbow Ring Stacker', 'educational', 'Lakdi Lab', 599, 749, 4.8, 267, ['0-1', '1-3'], '9 months and up', 52, ['Bestseller', 'Sale'], ['learning'], 'sun', 0,
    'Big, small, wobble, tall', 'Six glossy rings and one proud red ball. Little ones sort by size and colour long before they know they are doing maths.',
    ['Six graduated rings', 'Wide, steady wooden base', 'Easy to grip and wipe clean', 'Builds hand and eye coordination'], 'Beech wood, food-grade finish', '20 × 20 × 28 cm', { Pieces: '8' }],
  ['uttarayan-patang-set', 'Uttarayan Patang Set', 'outdoor', 'GJ01 Originals', 449, 449, 4.6, 98, ['5-8', '8+'], '6 years and up', 64, ['New'], ['outdoor'], 'coral', 0,
    'For the best day on the terrace', 'A bright fabric patang, a chunky firki and plain cotton thread that is gentle on fingers and birds. All you need to add is wind and a lot of shouting.',
    ['Re-usable fabric kite', 'Plain cotton thread, no glass coating', 'Easy-hold wooden firki', 'Flies in light wind'], 'Ripstop fabric, bamboo, cotton', 'Kite 60 × 60 cm', { Thread: '200 m cotton' }],
  ['chhuk-chhuk-train', 'Chhuk Chhuk Train', 'baby', 'Lakdi Lab', 999, 1249, 4.9, 203, ['1-3', '3-5'], '18 months and up', 19, ['Bestseller', 'Sale'], ['pretend', 'learning'], 'orange', 1,
    'All aboard the hallway express', 'A pull-along engine with a wagon full of blocks to load, unload and lose under the sofa. The wheels make a soft clickety sound on tiles.',
    ['Pull cord with chunky bead', 'Three stacking blocks', 'Wagon unhooks from the engine', 'Quiet, floor-friendly wheels'], 'Beech wood, cotton cord', '38 × 10 × 16 cm', { Pieces: '5' }],
  ['family-ludo-board', 'Family Ludo Board', 'puzzles-games', 'GJ01 Originals', 849, 999, 4.7, 119, ['5-8', '8+'], '5 years and up', 26, ['Sale'], ['learning'], 'teal', 0,
    'Where grandparents show no mercy', 'A proper wooden ludo board with weighty pieces and two big dice. Made to be brought out on Sundays and handed down after that.',
    ['Solid wood board', '16 glossy pawns', 'Two jumbo dice', 'Folds flat for travel'], 'Mango wood, resin pawns', '32 × 32 cm', { Players: '2 to 4' }],
  ['little-picasso-paint-set', 'Little Picasso Paint Set', 'creative-art', 'Rang Studio', 799, 799, 4.8, 134, ['3-5', '5-8'], '3 years and up', 41, ['Bestseller'], ['creative'], 'lime', 0,
    'Fridge door gallery, now open', 'Washable poster paints, four fat brushes and a real wooden palette. The colours are bright on paper and come off hands, tables and most siblings.',
    ['Washable, non-toxic paints', 'Four easy-grip brushes', 'Wooden palette', 'Sturdy brush pot'], 'Washable poster paint, wood', 'Box 30 × 24 × 12 cm', { Includes: '6 paints, 4 brushes, palette, pot' }],
  ['splashy-the-duck', 'Splashy the Duck', 'baby', 'GJ01 Originals', 249, 299, 4.7, 388, ['0-1', '1-3'], '6 months and up', 95, ['Bestseller', 'Sale'], ['pretend'], 'sky', 1,
    'Captain of the bathtub', 'The classic, done properly. Splashy floats upright, squeaks politely and has no hole underneath, so there is nowhere for bath water to hide.',
    ['Sealed body, no hidden water', 'Floats upright', 'Soft enough to chew', 'Wipes clean in seconds'], 'Natural rubber', '10 × 8 × 9 cm', { Care: 'Wipe with warm, soapy water' }],
  ['build-a-rocket', 'Build-a-Rocket', 'educational', 'Lakdi Lab', 1099, 1099, 4.8, 76, ['1-3', '3-5'], '2 years and up', 22, ['New'], ['learning', 'pretend'], 'sky', 1,
    'Stack it. Count down. Lift off.', 'Seven pieces stack into a rocket nearly as tall as a toddler’s imagination. The porthole is a magnifier, for inspecting alien ants.',
    ['Seven stacking pieces', 'Magnifying porthole', 'Teaches order and balance', 'Solid, stable fins'], 'Beech wood, acrylic lens', '16 × 16 × 36 cm', { Pieces: '7' }],
  ['gigi-the-giraffe', 'Gigi the Giraffe', 'soft-toys', 'Rui Friends', 1199, 1499, 4.9, 89, ['1-3', '3-5', '5-8'], '12 months and up', 4, ['Sale'], ['pretend'], 'orange', 0,
    'Sees bedtime coming from miles away', 'Tall, gentle and a little bit nosy. Gigi stands on four sturdy legs and is the perfect height for whispering into a toddler’s ear.',
    ['Stands on her own', 'Soft printed fabric', 'Stitched mane and tail', 'Surface washable'], 'Polyester fabric, fibre fill', '52 cm tall', { Care: 'Wipe clean' }],
  ['mud-monster-truck', 'Mud Monster Truck', 'remote-control', 'Zoom Garage', 2499, 2999, 4.6, 112, ['5-8', '8+'], '6 years and up', 9, ['Sale'], ['outdoor'], 'lime', 1,
    'Puddles should be worried', 'Huge treaded tyres and springy suspension for gardens, gravel and the one kerb everybody else goes around.',
    ['Four-wheel drive', 'Real spring suspension', 'Splash-resistant shell', 'Rechargeable battery'], 'ABS plastic, rubber, metal axles', '33 × 25 × 22 cm', { Batteries: 'Rechargeable pack and USB cable included', 'Run time': 'About 30 minutes' }],
  ['clover-the-bunny', 'Clover the Bunny', 'soft-toys', 'Rui Friends', 849, 849, 4.8, 173, ['0-1', '1-3', '3-5'], 'All ages', 33, ['Bestseller'], ['pretend'], 'coral', 0,
    'Excellent ears for secrets', 'Cloud-soft fur, pink-lined ears and a neat teal bow tie. Clover has never once told anybody what you said.',
    ['Cloud-soft long fur', 'Floppy, huggable arms', 'Embroidered features', 'Machine washable'], 'Polyester plush, recycled fibre fill', '38 cm with ears', { Care: 'Gentle machine wash, air dry' }],
  ['twist-and-turn-cube', 'Twist & Turn Cube', 'puzzles-games', 'GJ01 Originals', 349, 449, 4.5, 245, ['8+'], '8 years and up', 78, ['Sale'], ['learning'], 'sun', 1,
    'Nine tiles a side, one stubborn corner', 'A smooth-turning puzzle cube with raised colour tiles instead of stickers, so nobody can cheat by peeling.',
    ['Smooth, quick turning', 'Tiles, not stickers', 'Pocket sized', 'Beginner’s guide included'], 'ABS plastic', '5.7 × 5.7 × 5.7 cm', { Difficulty: 'Medium to bragging rights' }],
  ['sunny-notes-xylophone', 'Sunny Notes Xylophone', 'educational', 'Lakdi Lab', 949, 1149, 4.7, 92, ['1-3', '3-5'], '18 months and up', 28, ['Sale'], ['learning', 'creative'], 'coral', 0,
    'Sa re ga ma, in eight colours', 'Eight properly tuned bars and two round-headed mallets. Colour-coded song cards mean a first concert is about four minutes away.',
    ['Eight tuned bars', 'Two safe, round mallets', 'Five song cards', 'Non-slip feet'], 'Pine frame, steel keys', '36 × 22 × 6 cm', { Includes: 'Xylophone, 2 mallets, 5 song cards' }],
  ['gully-cricket-set', 'Gully Cricket Set', 'outdoor', 'GJ01 Originals', 1399, 1699, 4.8, 167, ['3-5', '5-8'], '4 years and up', 15, ['Bestseller', 'Sale'], ['outdoor'], 'teal', 0,
    'One tip, one hand, out', 'A light bat, a soft ball and stumps that stand up on concrete. House rules, arguments and neighbours’ windows sold separately.',
    ['Junior-weight bat', 'Soft ball for safe play', 'Free-standing stumps', 'Mesh carry bag'], 'Poplar willow, EVA foam, wood', 'Bat 66 cm', { Includes: 'Bat, ball, stumps, base, bag' }],
  ['happy-crayon-box', 'Happy Crayon Box', 'creative-art', 'Rang Studio', 299, 299, 4.6, 211, ['1-3', '3-5', '5-8'], '2 years and up', 120, ['New'], ['creative'], 'sun', 0,
    'Twenty-four ways to draw the sun', 'Thick, strong crayons that glide instead of scratch. They survive being dropped, stood on and used for architecture.',
    ['24 bright colours', 'Extra thick and break resistant', 'Washes off most walls', 'Sturdy keep-tidy box'], 'Non-toxic wax', 'Box 18 × 12 × 5 cm', { Includes: '24 crayons' }],
  ['peekaboo-shape-sorter', 'Peekaboo Shape Sorter', 'puzzles-games', 'Lakdi Lab', 899, 1099, 4.8, 154, ['1-3'], '12 months and up', 0, ['Sale'], ['learning'], 'lime', 1,
    'Does the star go in the heart? No. Again!', 'Eight shapes, eight holes and one lift-off lid. A quiet, satisfying puzzle that toddlers will happily solve forty times in a row.',
    ['Eight chunky shapes', 'Lift-off lid', 'Smooth, sanded edges', 'Builds problem solving'], 'Beech wood, water-based paint', '16 × 16 × 16 cm', { Pieces: '9' }],
  ['sky-loop-biplane', 'Sky Loop Biplane', 'outdoor', 'Lakdi Lab', 1149, 1149, 4.7, 64, ['3-5', '5-8'], '3 years and up', 18, ['New'], ['pretend', 'outdoor'], 'sky', 1,
    'Cleared for take-off from the sofa', 'A hand-flown wooden biplane with a propeller that really spins and a pilot who is always up for one more loop.',
    ['Spinning propeller', 'Rolling wheels', 'Removable pilot', 'Comfortable grip'], 'Beech wood, water-based paint', '26 × 30 × 14 cm', { Pieces: '2' }],
  ['brick-town-house', 'Brick Town House', 'building-blocks', 'GJ01 Originals', 1599, 1999, 4.7, 138, ['3-5', '5-8'], '4 years and up', 21, ['Sale'], ['creative'], 'orange', 0,
    'Red roof, blue skies, 140 bricks', 'A cheerful starter house with big, easy-click bricks. The picture guide builds three different homes before imagination takes over.',
    ['140 easy-click bricks', 'Three picture-guide builds', 'Opening front door', 'Bucket with lid'], 'ABS plastic', 'House 26 × 14 × 24 cm', { Pieces: '140' }],
  ['zippy-kick-scooter', 'Zippy Kick Scooter', 'outdoor', 'Zoom Garage', 2799, 3499, 4.8, 81, ['3-5', '5-8'], '3 to 8 years', 7, ['New', 'Sale'], ['outdoor'], 'lime', 0,
    'Streamers make it faster', 'Two wheels up front to help with balance, a low deck to help with courage and streamers to help with everything else.',
    ['Lean-to-steer front wheels', 'Height-adjustable handlebar', 'Foot brake', 'Low, grippy deck'], 'Aluminium, polypropylene, PU wheels', '60 × 28 × 78 cm', { 'Max rider weight': '50 kg' }],
  ['squish-dough-tubs', 'Squish Dough Tubs', 'creative-art', 'Rang Studio', 499, 599, 4.6, 196, ['1-3', '3-5'], '2 years and up', 58, ['Sale'], ['creative'], 'teal', 0,
    'Six colours, one glorious mess', 'Soft, stretchy dough that stays soft. Comes with a little rolling pin and cutters for making hearts, stars and extremely flat pizzas.',
    ['Six resealable tubs', 'Rolling pin and two cutters', 'Gentle, wheat-based dough', 'Lifts easily off tables'], 'Wheat flour, water, salt', '6 × 100 g tubs', { Allergens: 'Contains wheat' }],
  ['bead-counting-abacus', 'Bead Counting Abacus', 'educational', 'Lakdi Lab', 699, 849, 4.7, 127, ['3-5', '5-8'], '3 years and up', 34, ['Sale'], ['learning'], 'teal', 0,
    'Sixty beads of pure aha', 'Six rows of ten glossy beads that slide with a lovely click. Counting, adding and patterns all start making sense when you can push them.',
    ['60 smooth-sliding beads', 'Steady, wide feet', 'Starter activity sheet', 'Rounded frame'], 'Pine wood, steel rods', '30 × 10 × 28 cm', { Beads: '60' }],
  ['sky-dart-drone', 'Sky Dart Mini Drone', 'remote-control', 'Zoom Garage', 2999, 3499, 4.4, 73, ['8+'], '8 years and up', 11, ['New', 'Sale'], ['outdoor'], 'sky', 0,
    'Small, steady and full of surprises', 'One button takes off, one button lands. Full propeller guards and gentle beginner mode keep first flights friendly.',
    ['One-touch take-off and landing', 'Full propeller guards', 'Beginner speed mode', 'Two batteries included'], 'ABS plastic', '18 × 18 × 6 cm', { 'Flight time': 'About 8 minutes per battery', Use: 'Indoors, with an adult nearby' }],
  ['jingle-ring-rattle', 'Jingle Ring Rattle', 'baby', 'GJ01 Originals', 349, 349, 4.7, 149, ['0-1'], '3 months and up', 66, [], ['learning'], 'coral', 0,
    'Baby’s first percussion solo', 'A light, easy-to-hold ring with bright teething beads and a soft jingle that rewards every wave.',
    ['Light enough for tiny hands', 'Soft, chewable beads', 'Gentle jingle', 'Easy to wipe clean'], 'Food-grade silicone, ABS', '7 × 5 × 15 cm', { Care: 'Wipe with warm, soapy water' }],
  ['rainbow-arch-blocks', 'Rainbow Arch Blocks', 'building-blocks', 'Lakdi Lab', 1199, 1499, 4.9, 109, ['1-3', '3-5', '5-8'], '18 months and up', 17, ['New', 'Sale'], ['creative', 'learning'], 'sun', 0,
    'A bridge, a cradle, a cave, a smile', 'Seven nesting arches that become almost anything. Grown-ups buy it because it is beautiful on a shelf. It never stays on the shelf.',
    ['Seven nesting arches', 'Three rolling balls', 'Open-ended play', 'Hand-finished edges'], 'Linden wood, water-based stain', '36 × 7 × 18 cm', { Pieces: '10' }],
];

export const PRODUCTS: Product[] = S.map((s, i) => {
  const [slug, name, category, brand, price, mrp, rating, reviewCount, ages, ageLabel, stock, badges, interests, tint, spin, tagline, description, highlights, material, size, extra] = s;
  return {
    slug, name, category, brand, price, mrp, rating, reviewCount, ages, ageLabel, stock, badges, interests, tint, spin: !!spin, tagline, description, highlights,
    specs: { Brand: brand, 'Recommended age': ageLabel, Material: material, Size: size, ...extra },
    addedAt: badges.includes('New') ? 100 + i : S.length - i,
  };
});

/** Sample copy to show how reviews look. Always rendered with a visible "demo" label. */
export const DEMO_REVIEWS: (Review & { product: string })[] = [
  { id: 'r1', name: 'Sample parent A', rating: 5, title: 'Rides to school on the dashboard', body: 'The auto goes everywhere with us now. It has survived the stairs, the garden and a very determined toddler.', date: '2026-11-18', demo: true, product: 'ahmedabad-auto' },
  { id: 'r2', name: 'Sample parent B', rating: 5, title: 'Bedtime got easier', body: 'She will not sleep without Barney. He has been washed twice already and is still just as soft as the day he arrived.', date: '2026-11-11', demo: true, product: 'barney-the-teddy' },
  { id: 'r3', name: 'Sample parent C', rating: 4, title: 'An hour of quiet', body: 'We build a different castle every evening. The pieces feel solid and the colours are lovely. I only wish the bag were bigger.', date: '2026-11-02', demo: true, product: 'little-builder-castle' },
  { id: 'r4', name: 'Sample parent D', rating: 5, title: 'Best Sunday purchase', body: 'Three generations around one ludo board. My father has already accused everybody of cheating. Perfect.', date: '2026-10-27', demo: true, product: 'family-ludo-board' },
  { id: 'r5', name: 'Sample parent E', rating: 5, title: 'Goodbye, screen time', body: 'He lines up the wagon, loads the blocks and runs the hallway express until dinner. Wonderfully made and quiet on tiles.', date: '2026-10-15', demo: true, product: 'chhuk-chhuk-train' },
];

export const GENERIC_DEMO_REVIEWS: Review[] = [
  { id: 'g1', name: 'Sample parent F', rating: 5, title: 'Exactly as pictured', body: 'Bright, sturdy and nicely finished. It arrived well packed and went straight into play.', date: '2026-11-20', demo: true },
  { id: 'g2', name: 'Sample parent G', rating: 4, title: 'A hit in our house', body: 'Both children fight over it, which I am choosing to see as a good sign. Would happily buy again as a gift.', date: '2026-11-06', demo: true },
];
