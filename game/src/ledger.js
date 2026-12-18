// The Tide Ledger: the one persistent mechanic. The deck remembers.
// Every card you play earns a memory mark; marks evolve the card for good
// (3 marks: Remembered +1, 7 marks: Tidebound +2 and a gilt frame).
// Cards that lose a clash earn a scar: they cost 1 less forever after.
// The rival keepers read the ledger too: your most-played suit is the one
// they prepare a counter for, so leaning on one suit all campaign backfires.
import { cardById, SUITS } from './cards.js';

const KEY = 'returning-tide-ledger-v1';

export function freshLedger() {
  return { marks: {}, scars: {}, suitPlayed: {}, matches: 0, wins: 0, losses: 0,
           keepersBeaten: [], relicsWon: [], lastResult: '' };
}

export function loadLedger() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return Object.assign(freshLedger(), JSON.parse(raw));
  } catch (e) { /* private mode: the ledger lives for this visit */ }
  return freshLedger();
}

export function saveLedger(ledger) {
  try { localStorage.setItem(KEY, JSON.stringify(ledger)); } catch (e) { /* see above */ }
}

export function marksOf(ledger, cardId) { return ledger.marks[cardId] || 0; }
export function scarsOf(ledger, cardId) { return ledger.scars[cardId] || 0; }

export function evolutionOf(ledger, cardId) {
  const m = marksOf(ledger, cardId);
  if (m >= 7) return { tier: 2, label: 'Tidebound', bonus: 2 };
  if (m >= 3) return { tier: 1, label: 'Remembered', bonus: 1 };
  return { tier: 0, label: '', bonus: 0 };
}

export function recordPlay(ledger, card) {
  ledger.marks[card.id] = marksOf(ledger, card.id) + 1;
  ledger.suitPlayed[card.suit] = (ledger.suitPlayed[card.suit] || 0) + 1;
  const evo = evolutionOf(ledger, card.id);
  const justEvolved = marksOf(ledger, card.id) === 3 || marksOf(ledger, card.id) === 7;
  return justEvolved ? evo : null;
}

export function recordScar(ledger, card) {
  if (!ledger.scars[card.id]) ledger.scars[card.id] = 1;
}

export function favouriteSuit(ledger) {
  let best = null, bestN = 2; // a suit must be played 3+ times to be "read"
  for (const suit of Object.keys(SUITS)) {
    const n = ledger.suitPlayed[suit] || 0;
    if (n > bestN) { best = suit; bestN = n; }
  }
  return best;
}

export function ledgerSummary(ledger) {
  const evolved = Object.keys(ledger.marks).filter((id) => evolutionOf(ledger, id).tier > 0);
  const scarred = Object.keys(ledger.scars);
  const mostPlayed = Object.entries(ledger.marks).sort((a, b) => b[1] - a[1])[0];
  return {
    evolvedCount: evolved.length,
    scarredCount: scarred.length,
    favourite: favouriteSuit(ledger),
    mostPlayed: mostPlayed ? { card: cardById(mostPlayed[0]), marks: mostPlayed[1] } : null,
    totalMarks: Object.values(ledger.marks).reduce((a, b) => a + b, 0),
  };
}

// A seeded ledger for screenshot staging and the Puzzle mode, so the cover
// frame shows a deck mid-life: evolved cards, scars, a read favourite suit.
export function stagedLedger() {
  const ledger = freshLedger();
  ledger.marks = { c7: 8, c20: 5, c33: 4, c16: 3, c44: 6, c3: 2, c27: 3, c40: 1 };
  ledger.scars = { c18: 1, c30: 1 };
  ledger.suitPlayed = { tide: 14, lantern: 9, reef: 6, gale: 5 };
  ledger.matches = 11; ledger.wins = 7; ledger.losses = 4;
  ledger.keepersBeaten = [0, 1, 2];
  ledger.relicsWon = ['r0', 'r8'];
  return ledger;
}
