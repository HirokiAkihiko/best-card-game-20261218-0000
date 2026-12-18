// The card pool: 48 cards in 4 suits, 12 relics, 9 rival keepers, 3 lanes.
// Every card carries one keyword; keywords combine across a lane, so a hand
// is a small puzzle about order, suit and timing rather than raw power.
export const SUITS = {
  tide:    { name: 'Tide',    glyph: '≋', color: '#2ec4b6', dark: '#0b5563', blurb: 'draws and echoes' },
  reef:    { name: 'Reef',    glyph: '✿', color: '#ff7a90', dark: '#7a2340', blurb: 'grows and guards' },
  lantern: { name: 'Lantern', glyph: '✦', color: '#ffc857', dark: '#8a5a12', blurb: 'burns and pierces' },
  gale:    { name: 'Gale',    glyph: '➤', color: '#9db4ff', dark: '#33448f', blurb: 'surges and shatters' },
};

export const KEYWORDS = {
  surge:   'Surge: +2 while a suit-mate shares its lane',
  guard:   'Guard: soaks 3 lane damage before life is touched',
  bloom:   'Bloom: +1 power every round it stays on the table',
  echo:    'Echo: +2 if the last card you played shares its suit',
  drain:   'Drain: heal 1 when its lane wins a clash',
  pierce:  'Pierce: +2 damage when its lane wins a clash',
  mend:    'Mend: heal 2 when played',
  shatter: 'Shatter: −2 to the strongest foe card in its lane',
  draw:    'Tidecall: draw a card when played',
  anchor:  'Anchor: +3 while it is alone in its lane',
};

// [name, suit, cost, power, keyword, flavour]
const RAW = [
  ['Minnow Confession','tide',1,2,'draw','It tells the river everything.'],
  ['Second Current','tide',1,3,'echo','The first one was a rehearsal.'],
  ['Salt Psalm','tide',2,3,'mend','Sung where the boats come home.'],
  ['Undertow Archivist','tide',2,4,'echo','Files every drowned letter.'],
  ['Glass Eel','tide',2,4,'surge','You see it only in company.'],
  ['Harbour Bell','tide',3,5,'guard','Rings for ships that remember.'],
  ['Moonpool Cartographer','tide',3,5,'draw','Maps water that is not there yet.'],
  ['The Returning Tide','tide',4,7,'echo','It always brings something back.'],
  ['Widow of the Ferry','tide',4,6,'drain','She collects the crossing fee twice.'],
  ['Deep Ledger','tide',5,8,'anchor','Every debt, kept wet and legible.'],
  ['First Rain Saint','tide',5,7,'mend','Arrives before the clouds decide.'],
  ['Ocean in a Teacup','tide',6,10,'surge','Handle with both hands.'],
  ['Coral Choir','reef',1,2,'bloom','Hums a little louder each round.'],
  ['Anemone Truce','reef',1,3,'guard','Nobody stings first.'],
  ['Pink Barricade','reef',2,4,'guard','Beautiful, and entirely in the way.'],
  ['Hermit Landlord','reef',2,3,'bloom','Rent rises with the shell.'],
  ['Sponge Confessional','reef',2,4,'mend','Absorbs sins and seawater alike.'],
  ['Reef Matriarch','reef',3,5,'bloom','The whole wall is her garden.'],
  ['Urchin Parliament','reef',3,5,'shatter','Every motion ends in points.'],
  ['Lagoon Mirror','reef',4,6,'echo','Shows the foe their own hand.'],
  ['Barnacle Crown','reef',4,7,'guard','Heavy is the head that stays.'],
  ['Living Breakwater','reef',5,8,'guard','The storm files a complaint.'],
  ['Pearl Accountant','reef',5,7,'draw','Counts what the oysters owe.'],
  ['The First Reef','reef',6,10,'bloom','Older than the argument about it.'],
  ['Paper Lantern','lantern',1,3,'pierce','One bright idea, briefly.'],
  ['Moth Envoy','lantern',1,2,'draw','Carries news toward the light.'],
  ['Candle Duelist','lantern',2,4,'pierce','En garde, then gutter.'],
  ['Festival Arsonist','lantern',2,5,'shatter','Every parade needs a finale.'],
  ['Amber Moth','lantern',2,3,'echo','Preserved mid-obsession.'],
  ['Lighthouse Keeper','lantern',3,5,'guard','The light stays. So does he.'],
  ['Signal Pyre','lantern',3,6,'surge','Answer in kind, or not at all.'],
  ['Widowmaker Wick','lantern',4,7,'pierce','Trimmed for exactly one duel.'],
  ['Chandelier Golem','lantern',4,7,'anchor','It hangs. It waits. It drops.'],
  ['Solar Reliquary','lantern',5,8,'mend','A little noon, kept for emergencies.'],
  ['The Ninth Lantern','lantern',5,9,'surge','Eight were warnings.'],
  ['Dawn, Weaponised','lantern',6,11,'pierce','Sunrise, aimed.'],
  ['Kite Runner','gale',1,3,'surge','Faster with a friend on the string.'],
  ['Paper Storm','gale',1,2,'shatter','Cuts, then apologises.'],
  ['Albatross Post','gale',2,4,'draw','Delivers to ships that moved.'],
  ['Crosswind Thief','gale',2,4,'drain','Steals the gust, keeps the change.'],
  ['Banner of Elsewhere','gale',2,3,'echo','Planted wherever you are not.'],
  ['Storm Shepherd','gale',3,5,'surge','His flock is weather.'],
  ['Rooftop Duelist','gale',3,6,'pierce','The tiles remember every step.'],
  ['Monsoon Ledger','gale',4,6,'draw','Rain, itemised.'],
  ['Zephyr Assassin','gale',4,7,'shatter','You feel it after it leaves.'],
  ['Cloud Anchor','gale',5,8,'anchor','Moored to nothing, holding fast.'],
  ['The Long Gust','gale',5,8,'echo','It started three harbours ago.'],
  ['Hurricane, Retired','gale',6,10,'surge','Mostly stories now. Mostly.'],
];

export const CARDS = RAW.map(([name, suit, cost, power, keyword, flavour], i) => ({
  id: 'c' + i, name, suit, cost, power, keyword, flavour,
  text: KEYWORDS[keyword],
}));
export const cardById = (id) => CARDS.find((c) => c.id === id);

export const RELICS = [
  { id: 'r0',  name: 'Brass Tide-Gauge',   glyph: '◉', text: '+1 ink every round' },
  { id: 'r1',  name: 'Scarred Compass',    glyph: '✛', text: 'Your first card each round costs 1 less' },
  { id: 'r2',  name: 'Pearl of Second Chances', glyph: '○', text: 'Draw +1 card each round' },
  { id: 'r3',  name: 'Ember Wick',         glyph: '♨', text: 'Lantern cards +1 power' },
  { id: 'r4',  name: 'Reef Heart',         glyph: '♥', text: 'Reef cards bloom twice as fast' },
  { id: 'r5',  name: 'Gale Ribbon',        glyph: '≋', text: 'Gale cards +1 power in a shared lane' },
  { id: 'r6',  name: 'Tide Inkwell',       glyph: '✒', text: 'Tide cards draw on Echo too' },
  { id: 'r7',  name: 'Keeper’s Lantern',   glyph: '✦', text: 'Heal 1 at the start of each round' },
  { id: 'r8',  name: 'Ledger Ribbon',      glyph: '⚑', text: 'Evolved cards +1 extra power' },
  { id: 'r9',  name: 'Storm Glass',        glyph: '◇', text: 'Shatter hits for −3 instead of −2' },
  { id: 'r10', name: 'Anchor Charm',       glyph: '⚓', text: 'Guard soaks 5 instead of 3' },
  { id: 'r11', name: 'The Ninth Page',     glyph: '▤', text: 'Start each duel at +4 life' },
];

export const KEEPERS = [
  { name: 'Pell the Ferryboy',   suit: 'tide',    life: 20, style: 'plays cheap, draws deep',      taunt: 'Mind the gap between boats.' },
  { name: 'Mother Anemone',      suit: 'reef',    life: 24, style: 'walls up and blooms',          taunt: 'Come closer. The reef is kind.' },
  { name: 'Ivo of the Ninth Lamp', suit: 'lantern', life: 22, style: 'pierces one lane hard',      taunt: 'I keep the light. You keep the moths.' },
  { name: 'Sister Crosswind',    suit: 'gale',    life: 22, style: 'surges in pairs',              taunt: 'You cannot duel the weather.' },
  { name: 'The Undertow Twins',  suit: 'tide',    life: 26, style: 'echoes every suit you show',   taunt: 'We remember you twice.' },
  { name: 'Baron Barnacle',      suit: 'reef',    life: 30, style: 'guards everything, slowly',    taunt: 'I have been here since the harbour.' },
  { name: 'Captain Signal Pyre', suit: 'lantern', life: 26, style: 'burns the weakest lane',       taunt: 'Answer in kind, or not at all.' },
  { name: 'The Retired Hurricane', suit: 'gale',  life: 28, style: 'saves the big gust for last',  taunt: 'Mostly stories now. Mostly.' },
  { name: 'The Ledger Keeper',   suit: 'tide',    life: 34, style: 'counters your favourite suit', taunt: 'I have read your deck. It reads back.' },
];

export const LANES = [
  { name: 'The Shallows', glyph: '≋', rule: 'Tide cards +1 here' },
  { name: 'The Reef Wall', glyph: '✿', rule: 'Guard soaks +2 here' },
  { name: 'The Lantern Pier', glyph: '✦', rule: 'Pierce +1 here' },
];
