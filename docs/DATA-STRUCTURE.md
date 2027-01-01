# THE ARENA 2027 — Data Structure

## Purpose
Keep competition facts separate from page layout. The first prototype uses `data/competition.json` as a safe, read-only data contract. It can later be populated from Google Sheets through a controlled publishing process or a server-side API.

## Collections

| Collection | Purpose | Required fields |
|---|---|---|
| competition | Event metadata and current season prize pool | name, year, tagline, currency, quarterPrizePool |
| seasons | Independent season records | id, quarter, label, startMonth, endMonth, status |
| players | Approved public competitor profiles | id, displayName, department, active |
| matches | Announced challenge information (legacy week is a sort slot) | id, seasonId, week, title, description, rules, tutorialUrl, scheduledAt, status |
| results | Verified match results | matchId, playerId, placement, points, status |
| awards | Confirmed season awards | id, seasonId, playerId, awardType, prizeAmount, status |
| scoring | Published scoring policy | pointsByPlacement, tieBreakers, status |
| publication | Dataset freshness and publication state | lastUpdated, status |

## Publication and security rules
- The organiser pre-creates the roster; there is no public self-registration in the MVP.
- Use a stable internal player ID (for example, `P001`) to link results to a player; do not use names as database keys.
- Publish the approved competition nickname and department label only. Do not expose employee numbers, private contact details, or internal notes.
- Public visitors can view all published match results, historical scores, and leaderboards without signing in.
- Admin write operations must be protected by server-side authentication and authorization; never rely on hiding an admin page or hardcoding a password in frontend JavaScript.
- Do not include employee numbers, private contact details, credentials, or internal-only notes.
- Results must be marked verified before appearing in public rankings.
- Keep scoring rules configurable until the organiser confirms them.
- Never put Google service-account credentials, private API keys, or write tokens in browser code.
- If Google Sheets is used, publish through a read-only endpoint or a server-side integration. Do not expose an editable sheet or privileged credentials.
- The confirmed S01 policy is RM500 total and defined in `ArenaData.prizePolicy`. Legacy Sheet fields are retained for compatibility and never override S01 policy. Add optional selector fields using the existing read-only match and result tabs; see [Season 01 Rules](SEASON-01-RULES.md).

## Player field definitions

| Field | Type | Required | Purpose |
|---|---|---:|---|
| id | string | Yes | Stable internal key such as P001; never recycle an ID |
| displayName | string | Yes | Public competition nickname |
| department | string | Yes | Public department label; use a consistent spelling |
| avatarUrl | string or null | No | Optional public image URL; leave null until an approved image exists |
| active | boolean | Yes | Controls whether the player is active in the competition |
| recordType | string | Demo data only | Marks fictional development records as sample data |

The current eight-player roster is fictional sample data. Replace it with the organiser-approved list before official publication. A ready-to-fill CSV is available at `data/player-roster-template.csv`.

## Opening challenge

The owner-confirmed opening announcement is defined in `arena-data.js` separately from the live results feed. The display-only announcement never validates results. The published Sheet remains authoritative for dates, official placements, and Arena Points. Use match ID `S01-E01` for the Flappy Bird opening challenge unless a correct row already exists. Optional public result fields `round1`, `round2`, `round3` and `gameScore` are non-negative integers; they do not change Arena Points or the existing ranking calculation. Hall of Fame is not shown publicly.

## Current state
The template contains the confirmed Season 01 rules and empty players, matches, results and awards. Other season labels remain internal.

## Next integration step
Confirm individual game score aggregation, player display policy, and dates. S01 placement points and tie-break rules are confirmed. Then connect the approved source and validate the data before enabling live rankings.
