# THE ARENA 2027 — Project Skill

**Tagline:** NO MERCY. ONLY RANK.

## Purpose
Design and build a browser-based internal department competition platform. Employees can browse announced challenges, read rules, watch tutorials, follow match results, and track independent quarterly standings. The experience should feel like a cinematic esports tournament, not a conventional corporate dashboard.

## Product principles
- Public browsing requires no employee account or login. The separate invitation may link to a Google Form for voluntary challenger registration; photo upload requires a Google sign-in.
- Administrative changes must use proper authentication; a hidden URL is not security.
- Keep competition content and scoring data separate from presentation.
- Make the experience responsive across desktop, tablet, and mobile.
- Do not publish confidential employee or company information.
- Treat unconfirmed rules as configurable, not fixed requirements.

## Competition model
- Annual programme: 2027.
- Four independent quarterly seasons with flexible, organiser-announced games and dates. No fixed 13-game or 52-game requirement.
- Each season has its own leaderboard and champion.
- Points reset each quarter; no annual overall ranking, annual final or carry-over prize.
- Confirmed annual programme prize budget: RM1,000, split into four RM250 prizes for the highest-scoring competitor of each season.
- Placement points, individual game rules and tie-breakers still require owner confirmation. Do not declare a unique champion while final results or a tie remain unresolved.

## Visual identity — approved direction
**Dark Cinematic Esports Tournament.** This is the approved design direction. Keep the shared site shell dark. Game-specific artwork, match cards and guides can adopt each game's own colours and visual style.

### Visual character
- Cinematic, competitive, tense, and immersive.
- Deep near-black arena environment with controlled dramatic lighting.
- Blood-red accents for active competition and key actions.
- Restrained metallic gold for champions, podiums, and confirmed prize information.
- Strong, modern display typography paired with highly readable body text.
- Composition should feel like a real esports event identity, not a generic SaaS dashboard.

### Explicit exclusions
- No cyberpunk/neon livestream aesthetic.
- No luxury/premium championship visual direction.
- No brutalist underground visual direction.
- Avoid excessive glow, noisy gradients, decorative HUD elements, and generic card grids.

### Initial colour tokens
| Token | Value | Use |
|---|---|---|
| Background / Void | #08090C | Main page background |
| Surface / Carbon | #14161B | Panels and content surfaces |
| Primary red | #E32636 | Active states and key calls to action |
| Metallic gold | #D7B46A | Champion and prize accents only |
| Primary text | #F2F2F2 | Main content |
| Secondary text | #92949C | Supporting content |

### Typography
- Use a bold condensed display face for major headlines.
- Use a modern sans-serif for body copy and controls.
- Use tabular or monospaced numerals for scores, rankings, and statistics.
- Choose fonts deliberately and verify legibility at mobile sizes.

## Design skills workflow
- Anthropic Frontend Design: design planning, visual direction, typography, layout, and frontend craft.
- UI UX Pro Max: design-system research, UI patterns, and UX heuristics.
- Emil Kowalski Skills: purposeful motion, interaction feedback, and animation quality.
- Impeccable: design critique, responsive/accessibility audit, and polish.
Read `docs/DESIGN-SKILLS.md` for upstream links, installation guidance, responsibilities, and the required page workflow. External skills must not override this project brief or its approved Dark Cinematic direction.

## Experience and information architecture
1. Home / Current Season — invitation-friendly introduction, how to compete, scheduled challenges, confirmed prize breakdown and leaderboard preview.
2. Challenge Detail — title, description, rules, tutorial video, schedule, and published results.
3. Leaderboard — player totals, rank, score changes, and season filter.
4. Season Overview — match timeline and quarterly standings.
5. Hall of Fame — chronological vertical timeline of published match records; show at most five official finishers per match.

## Core homepage modules
- Cinematic hero with a clear explanation of the invited gaming competition and quarterly RM250 prize.
- Announced games and the current challenge as the primary interactive focus.
- Clear route to rules and tutorial.
- Quarter selection and an actual announced challenge list, without placeholder weeks.
- Current season prize pool, using confirmed figures only.
- Top competitors and link to the full leaderboard.
- Announced challenge and official result status.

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
- GitHub Pages may host static public assets, subject to organisation access and privacy requirements.
- Google Sheets may be used for early data management, but credentials must never be placed in browser code.
- Keep the architecture replaceable so a backend/database can be introduced later.

## Motion and interaction
- Use subtle, purposeful interaction feedback.
- Animate score changes only when useful and respect reduced-motion preferences.
- Publication status visuals may communicate publication status, but must not imply real access control.
- No countdown, live battle board, or achievement system for the first challenge.

## Accessibility and quality
- Maintain readable contrast and keyboard-accessible controls.
- Use semantic HTML and descriptive labels.
- Support small screens without horizontal overflow.
- Provide loading and error states for data-driven components. Hide data-dependent public navigation until official data exists: Competitors needs at least one active official player, Rankings needs a verified published result, and Hall of Fame needs a published top-five record. Hide the homepage ranking preview for seasons with no standings. Direct visits to unavailable pages return to Home only after a successful live-data response confirms the absence of data.
- Test the site at common desktop and mobile viewport sizes.

## Working method
- Before implementation, confirm unresolved competition rules with the project owner.
- Plan the visual system before adding complex features.
- Use the design-skill workflow documented in `docs/DESIGN-SKILLS.md`.
- Keep components reusable and data-driven.
- Document decisions and update this skill when the project direction changes.
- Never invent player names, results, rankings, or prize allocations.

## Invitation and avatar registration
- Invitation is a separate link at `/invite/`, with Explore opening the existing site and Accept using the published registration URL only after setup.
- Invited challengers can self-register via the organiser's Google Form. The owner remains the sole administrator. Require explicit consent before public display of name, department and generated avatar, and before sending a self-uploaded photo to the configured image-edit provider.
- Preserve the existing players schema and automatic page visibility. Keep raw photo IDs and processing state in a private queue; never expose the original upload. Paid AI processing is disabled until the owner configures and enables it. See `docs/REGISTRATION-SETUP.md`.
