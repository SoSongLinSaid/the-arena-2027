# THE ARENA 2027 — Product Requirements

## Product goal
An invitation-only independent personal gaming competition, unaffiliated with any company. Public Season 01 only; preserve the internal multi-season backend.

## Confirmed direction
- Project name: THE ARENA 2027.
- Tagline: NO MERCY. ONLY RANK.
- Public Season 01: six different games, two weeks per round, five regular rounds and an organiser-selected final.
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
- Planned Season 01 RM500 pool: RM300 / RM150 / RM50 season podium only; no per-round prizes. Personal contribution conditional on verified season outcome and published terms.
- Initial repository: SoSongLinSaid/the-arena-2027.

## Proposed pages
### Home
Intro explaining the invited gaming competition, how to join/play/earn points, current season, announced game list, planned season podium prizes, selector and collapsed terms.

### Match detail
Match title, how to play, rules, tutorial video, schedule, status, and results once published.

### Leaderboard
Season 01 only, current leader or completed champion, planned prize pool, rank, competitor, match count and Arena Points; no annual aggregation.

### Season page
Quarterly match history, season leaderboard, champion, and awards.

### Hall of Fame
Not included in the public site.

## Opening challenge — S01, Week 01
- Flappy Bird, using the designated external game at https://flappybird.io/.
- One week of individual practice followed by an in-person competition on a date to be announced. Three official rounds on mobile phones only; computers and laptops are not permitted. Absent players receive zero Arena Points for the missed match and no participation credit.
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
- Use confirmed season scoring and tie-break rules; see SEASON-01-RULES.md.
- Confirm exact game titles, schedules and any future changes before publishing.
- Final player roster, department labels, and approved public nicknames.
- Match scheduling and publication workflow.
- Whether the website is genuinely restricted to company users. A public JSON endpoint and public static website can be accessed by anyone who has the URL; confirm company policy before adding employee information.

## MVP acceptance criteria
- Home page clearly identifies the active season and current match.
- Visitors can open match rules and tutorial links.
- Leaderboard totals are calculated consistently from published results in the selected season only. Do not name a champion if a completed season still lacks match results or has tied top points.
- Public navigation limited to Season 01 only.
- Layout works on desktop and mobile.
- No private credentials or restricted employee data are exposed.
