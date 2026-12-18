# Ledger of the Returning Tide — 48 evolving cards, 12 relics, 9 keepers, 1 deck that remembers

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/HirokiAkihiko/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/HirokiAkihiko/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A harbour card duel against nine rival keepers, played over three lanes — the Shallows, the Reef Wall and the Lantern Pier — with **48 cards in 4 suits, 10 keywords, 12 draftable relics, 9 keepers and 6 modes**.

## The deck that remembers

The Tide Ledger is the persistent mechanic. Every card you play earns a **memory mark**, kept in your browser across duels and visits. At **3 marks** a card evolves to *Remembered* (+1 power forever); at **7** it turns *Tidebound* (+2, gilt frame). Cards on a lane that loses a clash earn a **scar** and cost 1 ink less forever after — defeat is written in cheaper ink.

The keepers read the ledger too. Play one suit three or more times and it becomes your read favourite: every keeper prepares a counter against it, and the ledger panel warns you in red. A one-suit deck gets stronger and more predictable at the same time, so the campaign pushes you to rotate suits, feed marks to new cards, and retire scarred veterans into cheap openers.

## How a duel runs

- Ink grows each round (3 → 9). Play cards from hand to lanes (max 4 per side), then ring the clash bell: the keeper answers with readable intent — it favours its own suit, tries to flip the lane you lead by the smallest margin, and holds its biggest card until round 4.
- Each lane compares power; the winner deals the difference through Guard to the other life total. Pierce sharpens overflow, Drain heals, Bloom grows every round a card survives, Echo rewards suit order, Surge rewards suit company, Shatter cracks the strongest foe, Anchor rewards standing alone.
- Lane rules: the Shallows favour Tide (+1), the Reef Wall strengthens Guard (+2 soak), the Lantern Pier sharpens Pierce.
- First to 0 life wins; after round 9 the higher life total takes the tide.

## Content

- **48 cards**: 12 each of Tide ≋ (draws and echoes), Reef ✿ (grows and guards), Lantern ✦ (burns and pierces), Gale ➤ (surges and shatters) — from Minnow Confession to Dawn, Weaponised.
- **12 relics** drafted after campaign wins: Brass Tide-Gauge, Scarred Compass, Pearl of Second Chances, Ember Wick, Reef Heart, Gale Ribbon, Tide Inkwell, Keeper's Lantern, Ledger Ribbon, Storm Glass, Anchor Charm, The Ninth Page.
- **9 keepers** with distinct styles, from Pell the Ferryboy to The Ledger Keeper, who counters your favourite suit outright.
- **6 modes**: Campaign, Quick Duel, Daily Tide (seeded), Endless Ledger, Puzzle Hand (fixed hand, win by round 9), Draft Tide.
- Keyboard: 1–7 select, Q/W/E play to a lane, Enter clash, H help, M mute, Esc harbour. Synthesized harbour sound, no audio files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. No build step, no network requests: every file the game loads lives under `game/`.
