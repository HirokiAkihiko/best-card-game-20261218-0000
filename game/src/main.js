// Entry point: screens, input (mouse + keyboard), modes, campaign flow,
// and deterministic screenshot staging (?shot=cover|title|draft|victory).
import { CARDS, RELICS } from './cards.js';
import { loadLedger, saveLedger, stagedLedger } from './ledger.js';
import { endRound, instance, newDuel, playCard } from './duel.js';
import { battleHTML, draftHTML, endHTML, helpHTML, titleHTML } from './render.js';
import { sfx, toggleMute } from './sound.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let ledger = loadLedger();
let screen = 'title';
let state = null;
let offers = [];
let showHelp = false;

function render() {
  if (screen === 'title') app.innerHTML = titleHTML(ledger);
  else if (screen === 'battle') app.innerHTML = battleHTML(state, ledger);
  else if (screen === 'draft') app.innerHTML = draftHTML(state, ledger, offers);
  else if (screen === 'end') app.innerHTML = endHTML(state, ledger, state.won);
  if (showHelp) app.innerHTML += helpHTML();
  bind();
}

function startDuel(mode, keeperIndex, seed, relics) {
  state = newDuel({ mode, keeperIndex, ledger, seed, relics: relics || ledger.relicsWon });
  screen = 'battle';
  render();
}

function startMode(mode) {
  const today = new Date();
  const dailySeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  if (mode === 'campaign') {
    const next = [0, 1, 2, 3, 4, 5, 6, 7, 8].find((i) => !ledger.keepersBeaten.includes(i)) ?? 8;
    startDuel('campaign', next, Date.now() % 100000, ledger.relicsWon);
  } else if (mode === 'daily') startDuel('daily', dailySeed % 9, dailySeed, ledger.relicsWon);
  else if (mode === 'endless') startDuel('endless', ledger.wins % 9, Date.now() % 100000, ledger.relicsWon);
  else if (mode === 'puzzle') {
    startDuel('puzzle', 1, 4242, []);
    state.hand = ['c7', 'c20', 'c33', 'c44', 'c16', 'c27'].map(instance);
    state.round = 7; state.ink = 9; state.playerLife = 9; state.foeLife = 11;
    state.banner = 'Puzzle Hand: win by round 9. Echo, Surge and Bloom are all in your hand — order matters.';
    render();
  } else if (mode === 'draft') {
    offers = RELICS.filter((r) => !ledger.relicsWon.includes(r.id)).slice(0, 3);
    state = { keeper: { name: 'the harbour draft' }, keeperIndex: 0, mode: 'draft' };
    screen = 'draft';
    render();
  } else startDuel('quick', Math.floor(Math.random() * 9), Date.now() % 100000, ledger.relicsWon);
}

function finishDuel() {
  ledger.matches += 1;
  if (state.won) {
    ledger.wins += 1;
    if (!ledger.keepersBeaten.includes(state.keeperIndex)) ledger.keepersBeaten.push(state.keeperIndex);
    sfx.win();
  } else { ledger.losses += 1; sfx.lose(); }
  ledger.lastResult = state.won ? 'victory' : 'defeat';
  saveLedger(ledger);
  screen = 'end';
  render();
}

function ringClashBell() {
  if (screen !== 'battle' || state.phase !== 'play') return;
  const over = endRound(state, ledger);
  sfx.clash();
  saveLedger(ledger);
  if (over !== null) finishDuel();
  else render();
}

function tryPlay(handIndex, laneIndex) {
  const before = state.banner;
  if (playCard(state, ledger, handIndex, laneIndex)) {
    state.selected = null;
    if (state.banner.includes('evolves')) sfx.evolve(); else sfx.play();
    saveLedger(ledger);
  } else if (state.banner === before) state.banner = 'That lane is full, or the ink is short.';
  render();
}

function bind() {
  app.querySelectorAll('[data-mode]').forEach((el) =>
    el.addEventListener('click', () => startMode(el.dataset.mode)));
  app.querySelectorAll('[data-hand]').forEach((el) => {
    const pick = () => { state.selected = Number(el.dataset.hand); sfx.select(); render(); };
    el.addEventListener('click', pick);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') pick(); });
  });
  app.querySelectorAll('[data-lane]').forEach((el) =>
    el.addEventListener('click', () => {
      if (state && state.selected !== null && screen === 'battle') {
        tryPlay(state.selected, Number(el.dataset.lane));
      }
    }));
  app.querySelectorAll('[data-relic]').forEach((el) =>
    el.addEventListener('click', () => {
      if (!ledger.relicsWon.includes(el.dataset.relic)) ledger.relicsWon.push(el.dataset.relic);
      saveLedger(ledger);
      if (state.mode === 'draft') startDuel('quick', 0, Date.now() % 100000, ledger.relicsWon);
      else startDuel('campaign', Math.min(8, state.keeperIndex + 1), Date.now() % 100000, ledger.relicsWon);
    }));
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  on('clash-btn', ringClashBell);
  on('hint-btn', () => { showHelp = true; render(); });
  on('close-help', () => { showHelp = false; render(); });
  on('mute-btn', () => { state.banner = toggleMute() ? 'Sound off.' : 'Sound on.'; render(); });
  on('quit-btn', () => { screen = 'title'; render(); });
  on('to-title', () => { screen = 'title'; render(); });
  on('rematch', () => startDuel(state.mode, state.keeperIndex, Date.now() % 100000, ledger.relicsWon));
  on('next-keeper', () => {
    offers = RELICS.filter((r) => !ledger.relicsWon.includes(r.id)).slice(0, 3);
    screen = 'draft';
    render();
  });
}

document.addEventListener('keydown', (e) => {
  if (screen !== 'battle') return;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '7' && state.hand[Number(k) - 1]) {
    state.selected = Number(k) - 1; sfx.select(); render();
  } else if (['q', 'w', 'e'].includes(k) && state.selected !== null) {
    tryPlay(state.selected, 'qwe'.indexOf(k));
  } else if (k === 'enter') ringClashBell();
  else if (k === 'h') { showHelp = !showHelp; render(); }
  else if (k === 'm') toggleMute();
  else if (k === 'escape') { screen = 'title'; render(); }
});

// Screenshot staging: a fixed mid-duel frame that shows the whole game —
// both hands, three contested lanes, evolved + scarred cards, relics, and
// the ledger panel with the keeper's prepared counter.
function stageShot(kind) {
  ledger = stagedLedger();
  if (kind === 'title') { screen = 'title'; render(); return; }
  state = newDuel({ mode: 'campaign', keeperIndex: 4, ledger, seed: 777, relics: ['r0', 'r8'] });
  state.round = 5; state.ink = 6; state.foeInk = 4;
  state.playerLife = 17; state.foeLife = 14;
  const put = (lane, side, ids, ages) => {
    state.lanes[lane][side] = ids.map((id, i) => {
      const inst = instance(id); inst.age = (ages && ages[i]) || 0; return inst;
    });
  };
  put(0, 'player', ['c7', 'c3'], [2, 1]);       // Tidebound Returning Tide + echo mate
  put(0, 'foe', ['c9', 'c5'], [1, 0]);
  put(1, 'player', ['c20', 'c16'], [3, 2]);     // blooming Reef Matriarch behind a guard
  put(1, 'foe', ['c18', 'c21'], [2, 1]);
  put(2, 'player', ['c33', 'c27'], [1, 0]);     // Remembered pierce pair
  put(2, 'foe', ['c30', 'c34'], [0, 1]);
  state.hand = ['c44', 'c40', 'c13', 'c24', 'c31'].map(instance);
  state.foeHand = ['c1', 'c12', 'c25', 'c38'].map(instance);
  state.selected = 0;
  state.banner = '✦ The Returning Tide is Tidebound (+2 forever) — but the Twins read your Tide favourite: counter prepared.';
  state.log = [
    'Clash: The Shallows 16–15 · The Reef Wall 15–13 · The Lantern Pier 17–19 — Guard soaked most of it.',
    'You play The Returning Tide (4 ink) to The Shallows.',
    'The Undertow Twins play Deep Ledger to The Shallows.',
    '✦ Barnacle Crown evolved: Remembered (+1 forever).',
  ];
  if (kind === 'draft') {
    offers = [RELICS[2], RELICS[5], RELICS[9]];
    screen = 'draft';
  } else if (kind === 'victory' || kind === 'defeat') {
    state.won = kind === 'victory';
    state.foeLife = state.won ? 0 : 6;
    state.playerLife = state.won ? 13 : 0;
    screen = 'end';
  } else screen = 'battle';
  render();
}

if (params.has('shot')) stageShot(params.get('shot'));
else render();
export { CARDS };
