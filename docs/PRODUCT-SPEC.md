# THE ARENA 2027 — Product Requirements

## Product goal
A browsable internal competition website for weekly department challenges, quarterly championships, and annual standings.

## Confirmed direction
- Project name: THE ARENA 2027.
- Tagline direction: NO MERCY. ONLY RANK.
- Four seasons per year, approximately 13 weekly matches per season.
- Public browsing without employee login or self-service registration.
- The organiser pre-creates and maintains the competitor roster.
- Competition nicknames are assigned by the organiser initially and may be amended by the organiser later.
- Match results, historical scores, and leaderboards are fully public; no result masking or top-three-only restriction.
- Only the organiser/admin needs authenticated access to create or edit players, matches, and results.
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
Published quarterly champions and annual award recipients.

## Data and publishing
Google Sheets is the proposed initial content and results source. The frontend must consume only safe read-only data. Never place service-account credentials, private API keys, or write tokens in client-side code.

## Decisions still required
- Final scoring system and tie-breaker rules.
- Whether all 13 matches count or whether drops/bonus rounds are allowed.
- Prize distribution across four quarters and annual awards.
- Whether the RM1,000 is one annual pool shared across quarters or includes a separate annual final.
- Final player roster, department labels, and approved public nicknames.
- Match scheduling and publication workflow.
- Multi-admin support is required. Proposed roles: Owner, Admin, and future Editor; access is invitation-only. See [Admin Architecture](ADMIN-ARCHITECTURE.md).
- Whether the website is genuinely restricted to company users. GitHub Pages on a public repository is publicly accessible; private-repository Pages availability and access controls depend on the GitHub plan and organisation settings.

## Administration direction
- Multiple administrators must be supported by the backend architecture.
- Public self-registration remains disabled; the Owner invites administrators.
- Role-based permissions and database-enforced authorization are required before enabling real admin writes.
- The proposed backend is Supabase Auth + PostgreSQL + RLS; integration is not yet active.

## MVP acceptance criteria
- Home page clearly identifies the active season and current match.
- Visitors can open match rules and tutorial links.
- Leaderboard totals are calculated consistently from published results.
- Users can navigate between all four seasons.
- Layout works on desktop and mobile.
- No private credentials or restricted employee data are exposed.