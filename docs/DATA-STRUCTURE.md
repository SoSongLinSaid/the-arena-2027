# THE ARENA 2027 — Data Structure

## Purpose
Keep competition facts separate from page layout. The first prototype uses `data/competition.json` as a safe, read-only data contract. It can later be populated from Google Sheets through a controlled publishing process or a server-side API.

## Collections

| Collection | Purpose | Required fields |
|---|---|---|
| competition | Event metadata and annual prize pool | name, year, tagline, currency, annualPrizePool |
| seasons | Four quarterly seasons | id, quarter, label, startMonth, endMonth, status |
| players | Approved public competitor profiles | id, displayName, department, active |
| matches | Weekly challenge information | id, seasonId, week, title, description, rules, tutorialUrl, scheduledAt, status |
| results | Verified match results | matchId, playerId, placement, points, status |
| awards | Confirmed seasonal and annual awards | id, seasonId, playerId, awardType, prizeAmount, status |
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
- The RM1,000 figure is the stated annual total only. Do not calculate or display quarterly prize allocations until confirmed.

## Current state
The initial JSON file contains the confirmed event metadata and four planned season labels. Players, matches, results, awards, and scoring values are intentionally empty or pending.

## Next integration step
Confirm the scoring policy, player display policy, prize allocation, and who may publish results. Then connect the approved source and validate the data before enabling live rankings.
