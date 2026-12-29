# Organiser guide — THE ARENA 2027

## Daily administration

Edit the private workbook **THE ARENA 2027 — Competition Data** in Google Drive → ChatGPT. Do not share the workbook or add confidential data. The public Apps Script endpoint is read-only; the website reads it whenever a page is opened or refreshed. No GitHub edits or redeployment are required for ordinary data updates.

All public records must be approved for public viewing. The published URL is not restricted to the company network. The currently deployed script reads all non-empty column headers in its seven tabs, so **never add confidential columns (or private notes) to these tabs**. Keep any private mapping in a separate private workbook.

## Which tab to edit

| Tab | Update | Required convention |
|---|---|---|
| competition | Annual prize amount and allocation status | Keep `MYR`, 2027; only change amounts when confirmed. |
| seasons | Quarterly season status | Use `S01`–`S04` and `planned`, `active`, `completed`. Set at most one active season. |
| players | Add or update the roster | Unique ID (e.g. `P001`), public nickname, public department, optional HTTPS avatar URL, `active` = TRUE, `recordType` = `official`. |
| matches | Publish a weekly challenge | Existing match ID, season ID, week 1–13 **within that season**. Fill title, description, rules separated by ` | `, optional HTTPS tutorial URL and date/time. Set `recordType` = `official` and `status` = `published` once ready. |
| results | Enter one final score per competitor per match | Existing match ID and player ID, integer placement (1, 2, 3…), numeric non-negative points, `recordType` = `official`. Use `draft` until checked, then `published`. |
| awards | Publish chosen award recipients | Unique award ID, season ID (`S01`–`S04` or `ANNUAL`), published player ID, title, public description, `status` = `published`. |
| scoring | Record approved scoring system | `status` = `pending` until approved. Points and tie-breakers are JSON text; example structure: `{"1":10,"2":8}` and `["Rule"]`. These examples are not the official scoring policy. |

## Every week

1. In `matches`, find this season's week, fill game information as draft, set `recordType` to `official`, then change status to `published` when ready. The game is now visible on Home; scores are still pending.
2. Record results in `results` with `status` = `draft`. Review every result and ensure there is only one row per match/player pair, with correct placements and points. Confirm scoring policy before publishing.
3. Change reviewed result status to `published`. Reload Rankings to check the weekly podium, full results and totals. Season and annual totals add published points; equal points share the same rank until a tie-break policy is implemented.
4. Add awards only after they are confirmed. Refresh to verify the published award.

## Important limitations

- Current API sends only active players. Do not delete a player or set active to FALSE if their historical scores need to remain in public standings; preserve their ID until an archive/withdrawal policy is implemented.
- The website excludes `sample`, `planned`, draft, orphaned and invalid data. Clear sample records before official use. Never use duplicate IDs or reuse old IDs.
- A blank page state is normal before the first publication. An API failure is explicitly shown as unavailable, not replaced by fictional data. Refresh after changes; no background polling is used.
- API access is anonymous and read-only; the sheet must stay private. If confidential company-only access becomes necessary, replace public hosting/API with authenticated company access.
- Only approved public image/tutorial links should be used. Rules and titles are displayed as text, not HTML.
- GitHub repository visibility and GitHub Pages deployment are independent of daily data entry. Keep repo settings unchanged until hosting is intentionally enabled.
