# SochMate Roadmap

## Current State (April 2026)

### Shipped
- **Game Analysis** — paste PGN or Chess.com URL → Stockfish move-by-move feedback (best/excellent/good/inaccuracy/mistake/blunder)
- **Opening Report** — win rate + accuracy per opening aggregated from all analyzed games; gambit tab with attacker-side stats
- **Gambit Library** — 9 gambits (King's Gambit, Evans, Smith-Morra, Fried Liver, Queen's Gambit, Budapest, Benko, Albin, Marshall) with theory text, key ideas, and interactive practice board
- **Games Dashboard** — full history of analyzed games per user
- **Auth** — Google sign-in + session management

---

## Planned Features

### P0 — Blunder Drill
**What:** Turn each user's own blunder/mistake moves from analyzed games into interactive puzzles. Show the position, ask "find the best move." Track attempts, streaks, and improvement over time.

**Why:** Fastest path to improvement — spaced repetition on your own mistakes. Zero new backend infrastructure needed; all the data is already in the database.

**Implementation notes:**
- Query `move_analyses` for `classification IN ('blunder', 'mistake')` per user
- Serve positions as FEN strings with the correct best move(s) as the answer
- Frontend: puzzle UI (similar to practice board) with correct/incorrect feedback and "try again" flow
- Track solve history in a new `puzzle_attempts` table for spaced repetition scheduling

---

### P1 — Opening Prep / Repertoire Trainer
**What:** User defines their repertoire (e.g. "I play 1.e4 as White, Sicilian Dragon as Black"). SochMate quizzes them move-by-move through the main lines and critical sidelines. Wrong moves trigger the correct move explanation.

**Why:** Converts SochMate from a review tool into a daily training tool. Directly addresses opening prep — the most requested feature.

**Implementation notes:**
- Extend the existing gambit practice board component (`GambitPractice.tsx`) to support branching variation trees
- Data format: JSON variation tree per opening line (ECO code + moves + annotations)
- Quiz mode: engine plays opponent moves, user must find the repertoire move; hints available
- Track "lines learned" and "lines due for review" per user (spaced repetition)
- Start with the most popular openings at club level (Ruy Lopez, Sicilian, French, Caro-Kann, London, King's Indian)

---

### P2 — Endgame Trainer
**What:** Interactive endgame modules for fundamental technique: K+P vs K (opposition, key squares, zugzwang), Lucena position, Philidor position, K+R vs K, B+N vs K, queen vs advanced pawn. Engine plays the losing side; user must demonstrate correct technique.

**Why:** The most neglected area of amateur chess study. Clean interactive endgame training is rare and differentiates SochMate from pure game-review tools.

**Implementation notes:**
- Same card structure as gambit library (theory card + practice board)
- FEN-based starting positions per module
- Engine (Stockfish) plays the defending side at low depth
- Success condition: checkmate or forced win within N moves
- Modules to build (Phase 1): K+P vs K, K+R vs K, Lucena, Philidor
- Modules to build (Phase 2): B+N vs K, queen endgames, rook vs pawn

---

### P3 — Tactics Puzzle Trainer
**What:** Themed tactical puzzles (fork, pin, skewer, back rank, discovered attack, deflection, etc.) sourced from the Lichess open puzzle database (~4M puzzles, free, tagged by theme and rating).

**Why:** Tactics is the backbone of chess improvement at all levels. A daily puzzle habit drives engagement and retention.

**Implementation notes:**
- Use the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CSV download, no API key needed) or the Lichess puzzle API
- Import a curated subset into the DB tagged by theme and rating range
- Frontend: timed puzzle UI with rating tracking (Elo-style per user)
- Filter puzzles by theme and difficulty; daily puzzle feature for engagement
- Track solve rate, average time, and rating over time

---

### P4 — Lichess Opening Explorer Integration
**What:** On any position (in a game review or standalone board), show master-game statistics — which moves were played, at what frequency, and with what win rate at the master/GM level.

**Why:** Contextualizes why a move is theoretically good or bad. Turns analysis into learning, not just critique.

**Implementation notes:**
- [Lichess Explorer API](https://lichess.org/api#tag/Opening-Explorer) — free, no key required
- Endpoint: `https://explorer.lichess.ovh/masters?fen=<FEN>`
- Show top moves with W/D/L counts and most notable games
- Surface this in the `AnalysisBoard` component when reviewing a specific move

---

### P5 — Progress Dashboard
**What:** Charts of accuracy, blunder rate, and opening win rate over time (weekly/monthly). Answers "am I actually improving?"

**Why:** Closes the feedback loop on improvement. High engagement driver — users check their progress regularly.

**Implementation notes:**
- All data already exists in the DB (move classifications, game results, opening stats)
- Add aggregation queries grouped by `created_at` week/month
- Frontend: line charts for accuracy trend, bar charts for blunder/mistake count per period
- Summary stats: "Your accuracy improved 4% this month", "Blunders down 30% vs last month"

---

### P6 — Personal Opening Tree
**What:** From the Opening Report, click into any opening and see a tree of variations from your own games — "you played 6.Nf3 in 8 games and 7.d4 in 2 games, with these results per branch."

**Why:** Helps identify exactly which deviations from the main line are costing the user points.

**Implementation notes:**
- Parse stored PGN move sequences and group by opening prefix
- Build a trie/tree structure per ECO code, track results per branch
- Visualize as an interactive tree (expand/collapse nodes) with W/D/L at each branch point

---

## Future / Exploratory

- **AI Move Explanations** — Claude-powered natural language explanation of why a move is good or bad (beyond "this was a blunder"). Could narrate the position, the missed idea, and the plan.
- **Game Themes / Pattern Detection** — identify recurring patterns across a user's games ("you consistently miss back-rank threats", "you tend to trade the good bishop")
- **Opponent Prep** — enter a Chess.com username, get a report on their opening tendencies and weaknesses
- **Study Groups / Shared Analysis** — share a game analysis with a friend or coach via link
- **Mobile App** — React Native wrapper around the core training features for daily puzzle/drill habits

---

## Priority Summary

| Feature | Effort | Impact | Status |
|---|---|---|---|
| Blunder Drill | Low | Very High | Planned |
| Opening Prep / Repertoire Trainer | Medium | High | Planned |
| Endgame Trainer | Medium | High | Planned |
| Tactics Puzzle Trainer | Medium | High | Planned |
| Lichess Opening Explorer | Low | Medium | Planned |
| Progress Dashboard | Low | Medium | Planned |
| Personal Opening Tree | Medium | Medium | Planned |
| AI Move Explanations | High | High | Exploratory |
| Pattern Detection | High | Medium | Exploratory |
| Opponent Prep | Medium | Medium | Exploratory |
