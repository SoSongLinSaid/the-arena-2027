# Organiser guide — THE ARENA 2027

## Daily administration

Edit the private workbook **THE ARENA 2027 — Competition Data** in Google Drive → ChatGPT. Do not share the workbook or add confidential data. The public Apps Script endpoint is read-only; the website reads it whenever a page is opened or refreshed. No GitHub edits or redeployment are required for ordinary data updates.

All public records must be approved for public viewing. The published URL is not restricted to the company network. The Season 01 API source uses a fixed season filter and an explicit public-field allowlist. After saving the revised `Code.gs` and updating the existing Apps Script web app deployment to a new version, the live endpoint no longer exports future seasons, legacy annual prizes or arbitrary sheet columns. Keep any private mapping in a separate private workbook. The approved registration responder URL remains public.

## Which tab to edit

| Tab | Update | Required convention |
|---|---|---|
| competition | Competition metadata | Keep `MYR`, 2027. The planned S01 pool is RM500, subject to prize conditions; existing Sheet prize fields are legacy metadata. |
| seasons | Quarterly season status | Use `S01`–`S04` and `planned`, `active`, `completed`. Set at most one active season. |
| players | Add or update the roster | Unique ID (e.g. `P001`), public nickname, public department, optional HTTPS avatar URL, `active` = TRUE, `recordType` = `official`. |
| matches | Publish an announced challenge | Unique match ID, season ID, S01 legacy week field = unique round order 1–6, each game different, two weeks per round. Retain historical season slots. Fill title, description, rules separated by ` | `, optional HTTPS tutorial URL and date/time. Set `recordType` = `official` and `status` = `published` once ready. |
| results | Enter one final score per competitor per match | Existing match ID and player ID, integer placement (1, 2, 3…), numeric non-negative points, `recordType` = `official`. Use `draft` until checked, then `published`. |
| awards | Publish confirmed season podium award recipients only | Unique award ID, season ID (`S01`–`S04`), published player ID, title, public description, `status` = `published`. |
| scoring | Record approved scoring system | `status` = `confirmed` for S01; scoring policy is documented in Season 01 Rules. |

## First match: Flappy Bird

The website already displays the owner-confirmed opening announcement (S01, week 1) even if the live API is temporarily unavailable. To publish the competition date and connect official results, create or update the **matches** row with ID `S01-E01`, seasonId `S01`, week `1`, title `Flappy Bird`, status `published`, recordType `official`. Use the existing correct match ID if a Flappy Bird row is already published. Leave scheduledAt blank until confirmed. Use that same match ID in results. Practice is at https://flappybird.io/.

There will be three official in-person rounds, played on mobile phones only. Computers and laptops are prohibited. Absentees receive 0 Arena Points for the missed match and no participation credit. The raw game-score aggregation method is pending; placement points and season tie-breakers are confirmed. Optional public columns `round1`, `round2`, `round3`, and `gameScore` can be added to the **results** tab for non-negative integer game scores. The existing `points` column is Arena Points and remains separate. Only populate gameScore when the organiser confirms the aggregation method. Do not publish results until placements and points are final.

Ranking uses published official results only. No Hall of Fame. See [Season 01 Rules](SEASON-01-RULES.md) for optional selector fields and operational checks.

## For each announced challenge

1. In `matches`, add a game with a unique ID and season/order slot, fill game information as draft, set `recordType` to `official`, then change status to `published` when ready. The game is now visible on Home; scores are still pending.
2. Record results in `results` with `status` = `draft`. Review every result and ensure there is only one row per match/player pair, with correct placements and points. Omit absent players from verified result rows. If an absence is recorded, leave placement blank or set `attendanceStatus=absent` (or `attemptCount=0`); the S01 website excludes it from ranking and completion credit. Use the approved season scoring policy before publishing.
3. Change reviewed result status to `published`. Reload Rankings to check the challenge podium, full results and season totals. The public standings use only S01 results and compute the best 4 + double final + completion points policy.
4. At season end verify all official challenge results, resolve tied highest points using approved rules, and set the season status to `completed`. Publish the confirmed seasonal award if needed. Only after all six rounds have verified results, confirm the season podium (RM300 / RM150 / RM50) subject to the published prize conditions. No cash is awarded for individual rounds.
5. The next season begins from zero; do not carry prior quarter points into new result rows.

## Battlefield Selector
Follow [Season 01 Rules & Operations](SEASON-01-RULES.md) to publish the next-game decision from the existing private Sheet. Players contact the organiser only after Rounds 1–4; the organiser directly selects Round 6 and publishes it. The public site never writes to the Sheet.

## Important limitations

- Current API sends only active players. Do not delete a player or set active to FALSE if their historical scores need to remain in public standings; preserve their ID until an archive/withdrawal policy is implemented.
- The website excludes `sample`, `planned`, draft, orphaned and invalid data. Clear sample records before official use. Never use duplicate IDs or reuse old IDs.
- A blank page state is normal before the first publication. An API failure is explicitly shown as unavailable, not replaced by fictional data. Refresh after changes; no background polling is used.
- API access is anonymous and read-only; the sheet must stay private. If confidential company-only access becomes necessary, replace public hosting/API with authenticated company access.
- Only approved public image/tutorial links should be used. Rules and titles are displayed as text, not HTML.
- GitHub repository visibility and GitHub Pages deployment are independent of daily data entry. Keep repo settings unchanged until hosting is intentionally enabled.
