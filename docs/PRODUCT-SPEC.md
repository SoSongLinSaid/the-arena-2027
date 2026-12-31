# THE ARENA 2027 — Product Requirements

## Product goal
A browsable internal competition website for invitation-only department game challenges and four independent quarterly championships.

## Confirmed direction
- Project name: THE ARENA 2027.
- Tagline: NO MERCY. ONLY RANK.
- Four independent quarterly seasons with flexible challenge schedules. No fixed number of games.
- Public browsing without employee login. A separate invitation allows invited challengers to self-register via Google Forms (Google sign-in required for photo upload).
- The organiser maintains and moderates the competitor roster; consented submissions can populate it automatically.
- Challengers submit a display name and department code for public display, subject to organiser review. A private Avatar Forge process may generate the public avatar after consent.
- Match results, historical scores, and leaderboards are public.
- Exactly one administrator: the organiser. No additional admin roles or multi-admin workflow.
- The organiser edits competition data through a private Google Spreadsheet.
- Google Apps Script provides a read-only JSON endpoint for the public website.
- Challenge pages include descriptions, rules, and optional tutorial videos.
- Results feed individual scores and leaderboards.
- Quarterly standings only; points reset each quarter, and there is no annual overall championship.
- Confirmed total programme budget: RM1,000, split equally as RM250 to the highest total-points competitor of each quarter.
- Initial repository: SoSongLinSaid/the-arena-2027.

## Proposed pages
### Home
Intro explaining the invited gaming competition, how to join/play/earn points, current season, announced game list, four RM250 prizes, and a data-dependent season leaderboard preview.

### Match detail
Match title, how to play, rules, tutorial video, schedule, status, and results once published.

### Leaderboard
Quarter selector, current leader or completed champion, RM250 season prize, rank, competitor, match count, and season Arena Points; no annual aggregation.

### Season page
Quarterly match history, season leaderboard, champion, and awards.

### Hall of Fame
A vertical timeline ordered by season and match week, showing at most the top five officially published finishers per match. The ranking page shows independent season standings.

## Opening challenge — S01, Week 01
- Flappy Bird, using the designated external game at https://flappybird.io/.
- One week of individual practice followed by an in-person competition on a date to be announced. Three official rounds.
- The match scoring method, tie-breakers, venue, equipment and Arena Points allocation remain unconfirmed. Points allocation is to be planned based on participant count.
- No countdown, live battle board or achievement system.
- Original campaign banner is promotional artwork, not game assets; the game is linked, not cloned or embedded.

## Data and publishing
- Google Sheets is the organiser's private data editor.
- Apps Script returns a public-safe JSON dataset using a read-only endpoint.
- Only published matches, published results, published awards, and active competitors should be exposed.
- Never place spreadsheet credentials, OAuth tokens, or edit tokens in client-side code.
- See [Google Sheets Setup](GOOGLE-SHEETS-SETUP.md) and [Admin Architecture](ADMIN-ARCHITECTURE.md).

## Decisions still required
- Final scoring system and tie-breaker rules.
- Exact game count, schedules, placement points and any future changes to the confirmed total-points rule.
- Final player roster, department labels, and approved public nicknames.
- Match scheduling and publication workflow.
- Whether the website is genuinely restricted to company users. A public JSON endpoint and public static website can be accessed by anyone who has the URL; confirm company policy before adding employee information.

## MVP acceptance criteria
- Home page clearly identifies the active season and current match.
- Visitors can open match rules and tutorial links.
- Leaderboard totals are calculated consistently from published results in the selected season only. Do not name a champion if a completed season still lacks match results or has tied top points.
- Users can navigate between all four seasons.
- Layout works on desktop and mobile.
- No private credentials or restricted employee data are exposed.
