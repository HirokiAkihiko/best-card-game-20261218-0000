// Rendering: DOM cards with suit colour + glyph (never text alone), a brass
// ledger panel that shows the deck's memory, and screens for title, draft,
// victory and defeat. Screenshot-first: the battle frame carries both hands,
// all three lanes, both life totals, relics and the ledger at a glance.
import { CARDS, KEEPERS, LANES, RELICS, SUITS, cardById } from './cards.js';
import { evolutionOf, ledgerSummary, marksOf, scarsOf } from './ledger.js';
import { cardCost, cardPower, laneTotals } from './duel.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHTML(state, ledger, inst, opts = {}) {
  const card = cardById(inst.cardId);
  const suit = SUITS[card.suit];
  const evo = opts.mine ? evolutionOf(ledger, card.id) : { tier: 0, label: '' };
  const scarred = opts.mine && scarsOf(ledger, card.id);
  const power = opts.laneIndex !== undefined
    ? cardPower(state, ledger, inst, opts.laneIndex, opts.mine ? 'player' : 'foe')
    : card.power + evo.bonus;
  const cost = opts.mine ? cardCost(state, ledger, inst, true) : card.cost;
  const marks = opts.mine ? marksOf(ledger, card.id) : 0;
  return '<article class="card suit-' + card.suit + (evo.tier ? ' evolved tier' + evo.tier : '') +
    (opts.selected ? ' selected' : '') + (opts.small ? ' small' : '') + '"' +
    (opts.handIndex !== undefined ? ' data-hand="' + opts.handIndex + '" tabindex="0" role="button"' : '') +
    ' style="--suit:' + suit.color + ';--suit-dark:' + suit.dark + '">' +
    '<header><span class="cost" title="ink cost">' + cost + '</span>' +
    '<span class="glyph">' + suit.glyph + '</span>' +
    '<span class="power" title="power">' + power + '</span></header>' +
    '<h4>' + esc(card.name) + '</h4>' +
    '<div class="art art-' + card.suit + '"><span>' + suit.glyph + '</span></div>' +
    '<p class="keyword">' + esc(card.keyword.toUpperCase()) + '</p>' +
    '<p class="text">' + esc(card.text) + '</p>' +
    (opts.mine ? '<footer>' + (evo.label ? '✦ ' + evo.label + ' · ' : '') +
      (marks ? 'memory ' + '●'.repeat(Math.min(7, marks)) + ' ' : '') +
      (scarred ? '⚔ scarred −1 ink' : '') + '</footer>' : '<footer>' + suit.name + '</footer>') +
    '</article>';
}

function foeCardBack(keeper) {
  const suit = SUITS[keeper.suit];
  return '<div class="card-back" style="--suit:' + suit.color + '">' + suit.glyph + '</div>';
}

export function ledgerPanelHTML(state, ledger) {
  const s = ledgerSummary(ledger);
  const fav = s.favourite ? SUITS[s.favourite] : null;
  const relics = state.relics.map((id) => RELICS.find((r) => r.id === id)).filter(Boolean);
  return '<aside class="ledger">' +
    '<h3>▤ The Tide Ledger</h3>' +
    '<p class="ledger-sub">the deck that remembers</p>' +
    '<dl>' +
    '<div><dt>memory marks</dt><dd>' + s.totalMarks + '</dd></div>' +
    '<div><dt>evolved cards</dt><dd>' + s.evolvedCount + ' / 48</dd></div>' +
    '<div><dt>scarred cards</dt><dd>' + s.scarredCount + '</dd></div>' +
    '<div><dt>record</dt><dd>' + ledger.wins + 'W – ' + ledger.losses + 'L</dd></div>' +
    '<div><dt>keepers beaten</dt><dd>' + ledger.keepersBeaten.length + ' / 9</dd></div>' +
    '</dl>' +
    (s.mostPlayed ? '<p class="ledger-line">Most remembered: <b>' + esc(s.mostPlayed.card.name) +
      '</b> (' + s.mostPlayed.marks + ' marks)</p>' : '') +
    (fav ? '<p class="ledger-line warn">Keepers read your favourite: <b style="color:' + fav.color +
      '">' + fav.glyph + ' ' + fav.name + '</b> — counter prepared.</p>'
      : '<p class="ledger-line">No favourite suit read yet. Play 3+ of one suit and keepers adapt.</p>') +
    '<h4>Relics (' + relics.length + ' / 12)</h4>' +
    (relics.length ? relics.map((r) =>
      '<p class="relic"><span>' + r.glyph + '</span> <b>' + esc(r.name) + '</b><br>' + esc(r.text) + '</p>').join('')
      : '<p class="ledger-line">Win a duel to draft a relic.</p>') +
    '<h4>Harbour log</h4>' +
    state.log.map((l) => '<p class="log-line">' + esc(l) + '</p>').join('') +
    '</aside>';
}

export function battleHTML(state, ledger) {
  const keeper = state.keeper;
  const lanes = state.lanes.map((lane, li) => {
    const t = laneTotals(state, ledger, li);
    const lead = t.player > t.foe ? 'lead-player' : t.foe > t.player ? 'lead-foe' : '';
    return '<section class="lane ' + lead + '" data-lane="' + li + '">' +
      '<div class="lane-head"><span>' + LANES[li].glyph + ' ' + LANES[li].name + '</span>' +
      '<span class="lane-rule">' + LANES[li].rule + '</span>' +
      '<span class="lane-score">' + t.foe + ' ⚔ ' + t.player + '</span></div>' +
      '<div class="lane-row foe-row">' +
        (lane.foe.length ? lane.foe.map((inst) =>
          cardHTML(state, ledger, inst, { laneIndex: li, small: true })).join('')
          : '<div class="empty-slot">keeper’s side</div>') + '</div>' +
      '<div class="lane-row player-row">' +
        (lane.player.length ? lane.player.map((inst) =>
          cardHTML(state, ledger, inst, { laneIndex: li, small: true, mine: true })).join('')
          : '<div class="empty-slot">click a card, then this lane</div>') + '</div>' +
      '</section>';
  }).join('');
  return '<main class="battle">' +
    '<header class="topbar">' +
      '<div class="brand">≋ Ledger of the Returning Tide</div>' +
      '<div class="versus"><b>' + esc(keeper.name) + '</b> <span>' + esc(keeper.style) + '</span></div>' +
      '<div class="lives"><span class="life foe-life">♥ ' + state.foeLife + '</span>' +
      '<span class="round">Round ' + state.round + ' / 9</span>' +
      '<span class="life player-life">♥ ' + state.playerLife + '</span></div>' +
    '</header>' +
    '<div class="table-wrap"><div class="table">' +
      '<div class="foe-hand"><span class="hand-label">' + esc(keeper.name) + '’s hand</span>' +
        state.foeHand.map(() => foeCardBack(keeper)).join('') +
        '<span class="ink">keeper ink ' + '◆'.repeat(Math.min(9, state.foeInk)) + '</span></div>' +
      '<div class="lanes">' + lanes + '</div>' +
      '<div class="banner">' + esc(state.banner || 'Play cards to lanes, then ring the clash bell.') + '</div>' +
      '<div class="player-hand">' +
        state.hand.map((inst, i) => cardHTML(state, ledger, inst,
          { handIndex: i, mine: true, selected: state.selected === i })).join('') +
      '</div>' +
      '<div class="controls">' +
        '<span class="ink big">ink ' + '◆'.repeat(state.ink) + '◇'.repeat(Math.max(0, 9 - state.ink)) + ' ' + state.ink + '</span>' +
        '<button id="clash-btn" class="primary">⚔ Ring the clash bell (Enter)</button>' +
        '<button id="hint-btn">How to play (H)</button>' +
        '<button id="mute-btn">Sound (M)</button>' +
        '<button id="quit-btn">Harbour (Esc)</button>' +
      '</div>' +
    '</div>' + ledgerPanelHTML(state, ledger) + '</div></main>';
}

export function titleHTML(ledger) {
  const s = ledgerSummary(ledger);
  const modes = [
    ['campaign', '⚓ Campaign', '9 rival keepers, relic draft after each win'],
    ['quick', '≋ Quick Duel', 'one keeper, full ledger, no strings'],
    ['daily', '✦ Daily Tide', 'today’s seed, same sea for everyone'],
    ['endless', '♾ Endless Ledger', 'keepers grow stronger, how deep can memory go'],
    ['puzzle', '✿ Puzzle Hand', 'a fixed hand, win in 3 rounds'],
    ['draft', '▤ Draft Tide', 'start by drafting a relic'],
  ];
  return '<main class="title-screen">' +
    '<div class="title-card">' +
    '<p class="kicker">48 EVOLVING CARDS · 12 RELICS · 9 RIVAL KEEPERS · 3 LANES · 1 DECK THAT REMEMBERS</p>' +
    '<h1>Ledger of<br>the Returning Tide</h1>' +
    '<p class="tagline">Every card you play is remembered. At <b>3 memory marks</b> it evolves for good; ' +
    'at <b>7</b> it turns Tidebound. Cards that lose earn a <b>scar</b> and cost less forever. ' +
    'But the keepers read your ledger too — lean on one suit and they prepare a counter.</p>' +
    '<div class="suit-row">' + Object.values(SUITS).map((suit) =>
      '<span class="suit-chip" style="--suit:' + suit.color + '">' + suit.glyph + ' ' +
      suit.name + ' — ' + suit.blurb + '</span>').join('') + '</div>' +
    '<div class="title-strip">' + ['c7', 'c17', 'c34', 'c46'].map((id) => {
      const card = cardById(id); const suit = SUITS[card.suit];
      return '<span class="strip-card" style="--suit:' + suit.color + ';--suit-dark:' + suit.dark + '">' +
        '<b>' + suit.glyph + ' ' + esc(card.name) + '</b><i>' + card.cost + ' ink · ' + card.power +
        ' power · ' + card.keyword.toUpperCase() + '</i></span>';
    }).join('') + '</div>' +
    '<div class="mode-grid">' + modes.map(([id, name, blurb]) =>
      '<button class="mode" data-mode="' + id + '"><b>' + name + '</b><span>' + blurb + '</span></button>').join('') +
    '</div>' +
    '<p class="title-ledger">Your ledger: ' + s.totalMarks + ' memory marks · ' + s.evolvedCount +
    ' evolved · ' + s.scarredCount + ' scarred · ' + ledger.wins + 'W–' + ledger.losses + 'L · ' +
    ledger.keepersBeaten.length + '/9 keepers beaten</p>' +
    '<p class="keys">Mouse or keys 1–7 select a card, Q/W/E play it to a lane, Enter rings the clash bell.</p>' +
    '</div></main>';
}

export function draftHTML(state, ledger, offers) {
  return '<main class="draft-screen"><div class="title-card">' +
    '<p class="kicker">THE LEDGER TURNS A PAGE</p>' +
    '<h1>Draft a relic</h1>' +
    '<p class="tagline">' + esc(state.keeper.name) + ' beaten. Choose one relic to carry ' +
    'into the next duel — your evolved cards and scars come with you.</p>' +
    '<div class="draft-row">' + offers.map((r) =>
      '<button class="draft-card" data-relic="' + r.id + '"><span class="draft-glyph">' + r.glyph +
      '</span><b>' + esc(r.name) + '</b><span>' + esc(r.text) + '</span></button>').join('') + '</div>' +
    '<p class="title-ledger">Ledger: ' + ledgerSummary(ledger).totalMarks + ' marks · ' +
    ledger.keepersBeaten.length + '/9 keepers beaten · next: ' +
    esc(KEEPERS[Math.min(8, state.keeperIndex + 1)].name) + '</p>' +
    '</div></main>';
}

export function endHTML(state, ledger, won) {
  const s = ledgerSummary(ledger);
  return '<main class="end-screen ' + (won ? 'victory' : 'defeat') + '"><div class="title-card">' +
    '<p class="kicker">' + (won ? 'THE TIDE RETURNS WHAT IT OWES' : 'THE TIDE KEEPS ITS RECEIPTS') + '</p>' +
    '<h1>' + (won ? '✦ Victory' : '≋ Defeat') + '</h1>' +
    '<p class="tagline">' + (won
      ? esc(state.keeper.name) + ' closes their ledger. Yours stays open: every mark, evolution and scar is kept.'
      : esc(state.keeper.name) + ' wins this tide. Your played cards keep their memory marks, ' +
        'and the scarred ones will cost less next duel — defeat is written in cheaper ink.') + '</p>' +
    '<div class="end-stats">' +
    '<span>♥ you ' + Math.max(0, state.playerLife) + '</span>' +
    '<span>♥ keeper ' + Math.max(0, state.foeLife) + '</span>' +
    '<span>rounds ' + state.round + '</span>' +
    '<span>memory marks ' + s.totalMarks + '</span>' +
    '<span>evolved ' + s.evolvedCount + '/48</span>' +
    '<span>record ' + ledger.wins + 'W–' + ledger.losses + 'L</span></div>' +
    '<div class="mode-grid two">' +
    (won && state.mode === 'campaign'
      ? '<button class="mode" id="next-keeper"><b>⚓ Draft &amp; next keeper</b><span>choose a relic, sail on</span></button>'
      : '<button class="mode" id="rematch"><b>≋ Rematch</b><span>same keeper, wiser deck</span></button>') +
    '<button class="mode" id="to-title"><b>▤ Back to harbour</b><span>modes, ledger, new tides</span></button>' +
    '</div></div></main>';
}

export function helpHTML() {
  return '<div class="help-overlay"><div class="title-card">' +
    '<h1>How to play</h1>' +
    '<p class="tagline">Play cards from your hand to the 3 lanes with ink. When you ring the clash bell, ' +
    'the keeper answers, then each lane compares power: the winner deals the difference (through Guard) ' +
    'to the other life total. First to 0 life, or ahead after round 9, wins.</p>' +
    '<p class="tagline"><b>The ledger:</b> played cards gain memory marks and evolve at 3 and 7, forever, ' +
    'across duels and visits. Losing cards gain a scar (−1 ink forever). Your most-played suit is read by ' +
    'keepers, who prepare a counter — vary your suits.</p>' +
    '<p class="tagline">Keywords: Surge, Guard, Bloom, Echo, Drain, Pierce, Mend, Shatter, Tidecall, Anchor. ' +
    'Lane rules: Shallows favour Tide, the Reef Wall strengthens Guard, the Lantern Pier sharpens Pierce.</p>' +
    '<button class="mode" id="close-help"><b>Back to the table</b></button>' +
    '</div></div>';
}
export { CARDS };
