# THE ARENA 2027 — Roster and Results Workflow

## Confirmed MVP decisions
- No employee login and no self-service registration.
- The organiser creates and maintains the competitor roster in advance.
- The organiser assigns each competitor an initial public competition nickname and can amend it later.
- All published match results, historical scores, and leaderboards are public.
- Employees can browse match information, rules, tutorial videos, results, and rankings without signing in.
- Administrative changes to the roster, matches, and results must be restricted to an authenticated admin.

## Player roster format

| Field | Required | Meaning | Example |
|---|---|---|---|
| id | Yes | Stable internal player key; never reuse | P001 |
| displayName | Yes | Public competition nickname | Player A |
| department | Recommended | Public department label | IT |
| active | Yes | Whether the player is currently active | true |

Do not publish employee numbers, personal email addresses, phone numbers, or internal notes. Keep any private HR mapping outside the public JSON dataset.

## Match format

| Field | Required | Meaning |
|---|---|---|
| id | Yes | Stable match key, e.g. M001 |
| seasonId | Yes | S01, S02, S03, or S04 |
| week | Yes | Legacy schedule/order slot 1–13 within the season; not a weekly requirement |
| title | Yes | Public match title |
| description | Yes | Short overview |
| rules | Yes | Rules/instructions |
| tutorialUrl | No | Public tutorial video URL |
| scheduledAt | No | Confirmed date/time in ISO 8601 |
| status | Yes | planned, open, completed, or published |

## Result format

| Field | Required | Meaning |
|---|---|---|
| matchId | Yes | Links to a match |
| playerId | Yes | Links to a roster entry |
| placement | No | Final placement, if the match uses ranking |
| points | Yes | Points awarded under the approved scoring policy |
| status | Yes | draft, verified, or published |

A result must not appear in public rankings until it is verified and published. A player should have at most one final result per match unless the organiser explicitly defines a multi-round format.

## Publishing workflow
1. Organiser creates the roster and checks public nicknames and department labels.
2. Organiser creates the match entry and adds rules/tutorial links.
3. After a match, organiser enters placements and points.
4. Organiser verifies the result against the source record.
5. Organiser publishes the result; public rankings update from published results only.

## Confirmed quarterly ranking policy
- Each season is standalone. Sum the published Arena Points earned in that season; the highest total wins RM250.
- Four RM250 prizes, RM1,000 total. No annual championship or cumulative public ranking.
- Games are published when scheduled; the number of games is not fixed.

## Ranking rules still awaiting confirmation
- Points awarded for each placement.
- Tie-break order.
- Treatment of absences, disqualifications, and withdrawals.
- Whether bonus rounds or dropped lowest scores exist.

Do not invent per-game scoring or tie-break rules. Calculate season standings from verified published points only; a tie remains unresolved until the organiser confirms the winner.

## MVP implementation sequence
1. Finalise the roster fields and collect the approved competitor list.
2. Confirm the scoring and tie-break rules.
3. Build the public results/leaderboard view using the existing JSON data contract.
4. Add a protected admin workflow for editing roster, matches, and results.
5. Test calculations and mobile layouts before publishing real results.
