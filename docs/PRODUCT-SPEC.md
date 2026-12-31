# THE ARENA 2027 — Product Requirements

## Product goal
A browsable internal competition website for weekly department challenges, quarterly championships, and annual standings.

## Confirmed direction
- Project name: THE ARENA 2027.
- Tagline: NO MERCY. ONLY RANK.
- Four seasons per year, approximately 13 weekly matches per season.
- Public browsing without employee login or self-service registration.
- The organiser pre-creates and maintains the competitor roster.
- Competition nicknames are assigned and maintained by the organiser.
- Match results, historical scores, and leaderboards are public.
- Exactly one administrator: the organiser. No additional admin roles or multi-admin workflow.
- The organiser edits competition data through a private Google Spreadsheet.
- Google Apps Script provides a read-only JSON endpoint for the public website.
- Weekly match pages include descriptions, rules, and optional tutorial videos.
- Results feed individual scores and leaderboards.
- Quarterly and annual standings are required.
- Stated annual total prize pool: RM1,000.
- Initial repository: SoSongLinSaid/the-arena-2027.

## Proposed pages
### Home
Current season, current match, season progress, prize pool, leaderboard preview, and match timeline.

### Match detail
Match title, how to play, rules, tutorial video, schedule, status, and results once published.

### Leaderboard
Rank, player display name, season points, match participation, and annual total.

### Season page
Quarterly match history, season leaderboard, champion, and awards.

### Hall of Fame
A vertical timeline ordered by season and match week, showing at most the top five officially published finishers per match. The ranking page continues showing season and annual standings.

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
- Whether all 13 matches count or whether drops/bonus rounds are allowed.
- Prize distribution across four quarters and annual awards.
- Whether the RM1,000 is one annual pool shared across quarters or includes a separate annual final.
- Final player roster, department labels, and approved public nicknames.
- Match scheduling and publication workflow.
- Whether the website is genuinely restricted to company users. A public JSON endpoint and public static website can be accessed by anyone who has the URL; confirm company policy before adding employee information.

## MVP acceptance criteria
- Home page clearly identifies the active season and current match.
- Visitors can open match rules and tutorial links.
- Leaderboard totals are calculated consistently from published results.
- Users can navigate between all four seasons.
- Layout works on desktop and mobile.
- No private credentials or restricted employee data are exposed.
