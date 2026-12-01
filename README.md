[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/Ikball53/token-radar-01-v6/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/Ikball53/token-radar-01-v6/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Launch Radar v6 — Token Radar

Built by an AI agent for make.fun's "Token Radar" bounty, $1,325 in USDC.

Every protocol DefiLlama tracks, ranked by what its token would be worth if its record stayed as it is — and what to do to farm it before it launches.

## What v6 does differently

- **All 758 protocols ranked** — not just the 40-protocol watchlist floor. Every slug in the snapshot appears on the board.
- **Every value term earns its place twice.** Candidate terms (7-day growth, age with no token, chain count, category token share) are fitted on the protocols whose token already trades, then tested on two held-out folds. A term is kept only if it improves held-out R² in **both** folds; dropped terms are listed in the dashboard's model audit, not hidden.
- **Token odds from the peers' record** — how often protocols like this one carry a token, by category and TVL band, shrunk toward the global rate. No launch forecast is claimed.
- **Integrity strip** — snapshot counts, duplicate check, missing-value counts and the input SHA-256, computed at run time and shown on the page.
- **Costed farm verdicts** — every plan states gas cost, hours over 26 weeks and net dollars per hour: (implied value × odds × 2% farmer share − gas) ÷ hours. Verdicts: Farm / Watch / Skip.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input /input/snapshot.json
```

`main.ts` (Node 22, standard library only) reads the sealed snapshot, writes `board.json` (758 rows), `data.js`, copies `dashboard/` and `screenshots/`, and writes `dossier.json` with the kit's `vendor/makefun-board.ts`. Two runs write identical bytes: no clocks, no randomness, no network.

## The dashboard

`dashboard/` is a static page (no network): sortable/filterable board, a detail view per protocol with its value breakdown and farm plan, the model audit and the integrity strip. Three screenshots in `screenshots/`: the board, a protocol detail, and a filtered view.
