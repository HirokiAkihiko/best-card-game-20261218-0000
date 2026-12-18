// Duel rules: 3 lanes, ink that grows each round, a keeper AI whose intent
// is readable (it favours its suit, answers your strongest lane, and reads
// your ledger's favourite suit), and a clash that turns lane totals into
// life damage through Guard, Pierce and Drain.
import { CARDS, KEEPERS, LANES, cardById } from './cards.js';
import { evolutionOf, favouriteSuit, recordPlay, recordScar, scarsOf } from './ledger.js';

let uid = 1;
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function shuffled(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const instance = (cardId) => ({ uid: uid++, cardId, age: 0, weakened: 0 });

export function buildDeck(rng, suitBias) {
  const pool = CARDS.filter((c) => !suitBias || c.suit === suitBias || rng() < 0.45);
  return shuffled(pool, rng).slice(0, 24).map((c) => instance(c.id));
}

export function newDuel({ mode, keeperIndex, ledger, seed, relics }) {
  const rng = makeRng(seed);
  const keeper = KEEPERS[keeperIndex % KEEPERS.length];
  const state = {
    mode, keeperIndex, keeper, rng, round: 1, phase: 'play',
    playerLife: 24 + (relics.includes('r11') ? 4 : 0),
    foeLife: keeper.life,
    ink: 3, foeInk: 3 + Math.floor(keeperIndex / 3), selected: null, lastSuit: null, foeLastSuit: null,
    lanes: LANES.map(() => ({ player: [], foe: [] })),
    relics: [...relics], log: [], banner: '', clash: null, playedThisRound: 0,
    counterSuit: favouriteSuit(ledger),
    deck: buildDeck(rng), foeDeck: buildDeck(rng, keeper.suit),
    hand: [], foeHand: [], discard: [],
  };
  drawCards(state, 'hand', 5);
  drawCards(state, 'foeHand', 5);
  log(state, keeper.name + ' opens the ledger. “' + keeper.taunt + '”');
  if (state.counterSuit) {
    log(state, 'The keeper has read your ledger: your ' + state.counterSuit +
      ' cards face a prepared counter (+1 guard against them).');
  }
  return state;
}

export function drawCards(state, who, n) {
  const deck = who === 'hand' ? state.deck : state.foeDeck;
  for (let i = 0; i < n && deck.length; i++) state[who].push(deck.pop());
}
export function log(state, line) { state.log.unshift(line); state.log = state.log.slice(0, 7); }

export function cardCost(state, ledger, inst, mine) {
  const card = cardById(inst.cardId);
  let cost = card.cost;
  if (mine && scarsOf(ledger, card.id)) cost -= 1;                 // scar: cheaper forever
  if (mine && state.relics.includes('r1') && state.playedThisRound === 0) cost -= 1;
  return Math.max(0, cost);
}

export function cardPower(state, ledger, inst, laneIndex, side) {
  const card = cardById(inst.cardId);
  const lane = state.lanes[laneIndex][side];
  let power = card.power - inst.weakened;
  if (side === 'player') {
    const evo = evolutionOf(ledger, card.id);
    power += evo.bonus + (evo.tier && state.relics.includes('r8') ? 1 : 0);
    if (card.suit === 'lantern' && state.relics.includes('r3')) power += 1;
    if (card.suit === 'gale' && state.relics.includes('r5') && lane.length > 1) power += 1;
  }
  if (card.keyword === 'bloom') {
    const rate = side === 'player' && state.relics.includes('r4') && card.suit === 'reef' ? 2 : 1;
    power += inst.age * rate;
  }
  if (card.keyword === 'surge' && lane.some((o) => o !== inst && cardById(o.cardId).suit === card.suit)) power += 2;
  if (card.keyword === 'anchor' && lane.length === 1) power += 3;
  if (laneIndex === 0 && card.suit === 'tide') power += 1;        // The Shallows
  return Math.max(0, power);
}

export function laneTotals(state, ledger, laneIndex) {
  const total = (side) => state.lanes[laneIndex][side]
    .reduce((sum, inst) => sum + cardPower(state, ledger, inst, laneIndex, side), 0);
  const guard = (side) => state.lanes[laneIndex][side]
    .filter((inst) => cardById(inst.cardId).keyword === 'guard')
    .reduce((sum) => sum + (state.relics.includes('r10') && side === 'player' ? 5 : 3) +
      (laneIndex === 1 ? 2 : 0), 0);
  return { player: total('player'), foe: total('foe'),
           playerGuard: guard('player'), foeGuard: guard('foe') };
}

export function playCard(state, ledger, handIndex, laneIndex) {
  const inst = state.hand[handIndex];
  if (!inst || state.lanes[laneIndex].player.length >= 4) return false;
  const card = cardById(inst.cardId);
  const cost = cardCost(state, ledger, inst, true);
  if (cost > state.ink) { state.banner = 'Not enough ink for ' + card.name + '.'; return false; }
  state.ink -= cost;
  state.hand.splice(handIndex, 1);
  state.lanes[laneIndex].player.push(inst);
  state.playedThisRound += 1;
  const echoed = card.keyword === 'echo' && state.lastSuit === card.suit;
  if (echoed) inst.weakened -= 2;                                  // echo bonus rides as negative weaken
  if (card.keyword === 'mend') state.playerLife = Math.min(30, state.playerLife + 2);
  if (card.keyword === 'draw' || (echoed && state.relics.includes('r6'))) drawCards(state, 'hand', 1);
  if (card.keyword === 'shatter') shatter(state, laneIndex, 'foe');
  state.lastSuit = card.suit;
  const evolved = recordPlay(ledger, card);
  state.banner = evolved
    ? '✦ ' + card.name + ' evolves: ' + evolved.label + ' (+' + evolved.bonus + ' forever). The ledger remembers.'
    : card.name + ' takes ' + LANES[laneIndex].name + '.';
  log(state, 'You play ' + card.name + ' (' + card.cost + ' ink) to ' + LANES[laneIndex].name + '.');
  return true;
}

function shatter(state, laneIndex, side) {
  const lane = state.lanes[laneIndex][side];
  if (!lane.length) return;
  const strongest = lane.reduce((a, b) =>
    cardById(a.cardId).power >= cardById(b.cardId).power ? a : b);
  strongest.weakened += state.relics.includes('r9') ? 3 : 2;
  log(state, 'Shatter cracks ' + cardById(strongest.cardId).name + '.');
}

// Keeper AI: readable intent. It answers the lane you lead by least margin
// it can flip, favours its own suit, and holds its biggest card for round 4+.
export function keeperTurn(state, ledger) {
  let guard = 0;
  while (state.foeInk > 0 && state.foeHand.length && guard++ < 6) {
    const affordable = state.foeHand
      .map((inst, i) => ({ inst, i, card: cardById(inst.cardId) }))
      .filter(({ card }) => card.cost <= state.foeInk)
      .filter(({ card }) => state.round >= 4 || card.cost <= 4);
    if (!affordable.length) break;
    affordable.sort((a, b) =>
      (b.card.power + (b.card.suit === state.keeper.suit ? 2 : 0)) -
      (a.card.power + (a.card.suit === state.keeper.suit ? 2 : 0)));
    const pick = affordable[0];
    let bestLane = 0, bestScore = -Infinity;
    state.lanes.forEach((lane, li) => {
      if (lane.foe.length >= 4) return;
      const t = laneTotals(state, ledger, li);
      const flip = t.player - t.foe;
      const score = (flip > 0 && flip <= pick.card.power + 2 ? 10 - flip : 0) +
        (lane.foe.some((o) => cardById(o.cardId).suit === pick.card.suit) ? 2 : 0) +
        state.rng() * 1.5;
      if (score > bestScore) { bestScore = score; bestLane = li; }
    });
    state.foeInk -= pick.card.cost;
    state.foeHand.splice(pick.i, 1);
    state.lanes[bestLane].foe.push(pick.inst);
    if (pick.card.keyword === 'shatter') shatter(state, bestLane, 'player');
    if (pick.card.keyword === 'mend') state.foeLife += 2;
    if (pick.card.keyword === 'draw') drawCards(state, 'foeHand', 1);
    state.foeLastSuit = pick.card.suit;
    log(state, state.keeper.name + ' plays ' + pick.card.name + ' to ' + LANES[bestLane].name + '.');
  }
}

export function clash(state, ledger) {
  const results = [];
  state.lanes.forEach((lane, li) => {
    const t = laneTotals(state, ledger, li);
    let damage = 0, winner = 'tie';
    if (t.player > t.foe) {
      winner = 'player';
      damage = Math.min(7, t.player - t.foe - t.foeGuard);
      const pierce = lane.player.filter((i) => cardById(i.cardId).keyword === 'pierce').length;
      if (damage > 0) damage += pierce * (li === 2 ? 3 : 2);
      if (state.counterSuit && lane.player.some((i) => cardById(i.cardId).suit === state.counterSuit)) {
        damage = Math.max(0, damage - 1);                          // the prepared counter
      }
      state.foeLife -= Math.max(0, damage);
      const drains = lane.player.filter((i) => cardById(i.cardId).keyword === 'drain').length;
      state.playerLife = Math.min(30, state.playerLife + drains);
      lane.foe.forEach((inst) => { inst.weakened += 1; });
    } else if (t.foe > t.player) {
      winner = 'foe';
      damage = Math.max(0, Math.min(7, t.foe - t.player - t.playerGuard));
      const pierce = lane.foe.filter((i) => cardById(i.cardId).keyword === 'pierce').length;
      if (damage > 0) damage += pierce * 2;
      state.playerLife -= damage;
      lane.player.forEach((inst) => recordScar(ledger, cardById(inst.cardId)));
    }
    results.push({ lane: li, ...t, winner, damage });
  });
  state.clash = results;
  const summary = results.map((r) =>
    LANES[r.lane].name + ' ' + r.player + '–' + r.foe +
    (r.winner === 'tie' ? ' held' : ' (' + r.damage + ' dmg)')).join(' · ');
  log(state, 'Clash: ' + summary);
  state.banner = 'Clash — ' + summary;
  return results;
}

export function endRound(state, ledger) {
  keeperTurn(state, ledger);
  clash(state, ledger);
  state.lanes.forEach((lane) => [...lane.player, ...lane.foe].forEach((i) => { i.age += 1; }));
  if (state.playerLife <= 0 || state.foeLife <= 0 || state.round >= 9) {
    state.phase = 'over';
    state.won = state.foeLife <= 0 || (state.round >= 9 && state.playerLife > state.foeLife);
    return state.won;
  }
  state.round += 1;
  state.ink = Math.min(9, 2 + state.round) + (state.relics.includes('r0') ? 1 : 0);
  state.foeInk = Math.min(10, 2 + state.round + Math.floor(state.keeperIndex / 3));
  state.playedThisRound = 0;
  if (state.relics.includes('r7')) state.playerLife = Math.min(30, state.playerLife + 1);
  drawCards(state, 'hand', 2 + (state.relics.includes('r2') ? 1 : 0));
  drawCards(state, 'foeHand', 2);
  return null;
}
