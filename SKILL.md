# THE ARENA 2027 — Project Skill

**Tagline:** NO MERCY. ONLY RANK.

## Purpose
Design and build a browser-based internal department competition platform. Employees can browse weekly challenges, read rules, watch tutorials, follow match results, and track quarterly and annual standings. The experience should feel like a cinematic underground gaming arena, not a conventional corporate dashboard.

## Product principles
- Public browsing requires no employee account or login.
- Administrative changes must use proper authentication; a hidden URL is not security.
- Keep competition content and scoring data separate from presentation.
- Make the experience responsive across desktop, tablet, and mobile.
- Do not publish confidential employee or company information.
- Treat unconfirmed rules as configurable, not fixed requirements.

## Competition model
- Annual programme: 2027.
- Four quarterly seasons, approximately 13 weekly matches per season.
- Each season has its own leaderboard and champion.
- Maintain an annual overall leaderboard across all four seasons.
- The currently stated total annual prize pool is RM1,000.
- Number and value of prizes, scoring rules, tie-breakers, and consolation awards require owner confirmation.

## Visual identity
Direction: Dark Cinematic Gaming Interface with a restrained underground tournament atmosphere.

### Initial colour tokens
| Token | Value | Use |
|---|---|---|
| Background | #08090C | Main page background |
| Surface | #14161B | Cards and panels |
| Primary red | #E32636 | Active states and key calls to action |
| Metallic gold | #D7B46A | Champion and prize accents |
| Primary text | #F2F2F2 | Main content |
| Secondary text | #92949C | Supporting content |

Use red and gold selectively. Preserve contrast and readability. Avoid excessive glow, noisy gradients, and overdecorated esports clichés.

### Typography
- Use a bold condensed display face for major headlines.
- Use a modern sans-serif for body copy and controls.
- Use monospaced numerals for scores, rankings, and statistics.

## Experience and information architecture
1. Home / Current Season — season status, current match, prize pool, leaderboard preview, and progress.
2. Weekly Match Detail — title, description, rules, tutorial video, schedule, and published results.
3. Leaderboard — player totals, rank, score changes, and season filter.
4. Season Overview — match timeline and quarterly standings.
5. Hall of Fame — confirmed past champions and awards.

## Core homepage modules
- Cinematic hero with season identity and current week.
- Current weekly match card with a clear route to rules and tutorial.
- Vertical or horizontal season timeline showing weekly matches.
- Current season prize pool.
- Top competitors and link to the full leaderboard.
- Season progress indicator.

## Data model direction
Initial prototype may use Google Sheets as a managed source. Suggested logical tables:
- Players: stable player ID, display name, optional team or department, optional avatar URL, active status.
- Seasons: season ID, year, quarter, start date, end date, status, prize pool.
- Matches: match ID, season ID, week number, title, description, rules, tutorial URL, scheduled date, status.
- Results: match ID, player ID, placement, points, result status.
- Awards: season ID, player ID, award type, prize amount, publication status.

Do not expose private sheet credentials in frontend JavaScript. Use a safe read-only published data source or a server-side/API layer. Validate and sanitize all displayed content.

## Administration and security
- Public pages are read-only and require no login.
- Admin access must be authenticated with an appropriate identity provider or protected backend.
- Do not rely on an obscure route, client-side password, or secret embedded in source code.
- Restrict write access to authorized administrators.
- Keep auditability for score changes and published results.

## Technology direction
- Begin with a lightweight responsive frontend.
- GitHub repository is the source of truth for code and project documentation.
- GitHub Pages may host static public assets, subject to the organisation's access and privacy requirements.
- Google Sheets may be used for early data management, but credentials must never be placed in browser code.
- Keep the architecture replaceable so a backend/database can be introduced later.

## Motion and interaction
- Use subtle hover states and restrained red edge lighting.
- Animate score changes only when useful and respect reduced-motion preferences.
- Weekly unlock visuals may communicate publication status, but must not imply real access control.
- Champion reveal and rivalry comparisons are optional future enhancements.

## Accessibility and quality
- Maintain readable contrast and keyboard-accessible controls.
- Use semantic HTML and descriptive labels.
- Support small screens without horizontal overflow.
- Provide loading, empty, and error states for data-driven components.
- Test the site at common desktop and mobile viewport sizes.

## Working method
- Before implementation, confirm unresolved competition rules with the project owner.
- Build the visual system before adding complex features.
- Keep components reusable and data-driven.
- Document decisions and update this skill when the project direction changes.
- Never invent player names, results, rankings, or prize allocations.