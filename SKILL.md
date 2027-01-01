# THE ARENA 2027 — Project Skill

**Tagline:** NO MERCY. ONLY RANK.

## Purpose
Design and build a browser-based, privately organised gaming competition for invited peers, independent of employers. Participants can browse announced challenges, read rules, watch tutorials, follow match results, and track independent quarterly standings. The experience should feel like a cinematic esports tournament, not a conventional corporate dashboard.

## Product principles
- Public browsing requires no employee account or login. The separate invitation may link to a Google Form for voluntary challenger registration; photo upload requires a Google sign-in.
- Administrative changes must use proper authentication; a hidden URL is not security.
- Keep competition content and scoring data separate from presentation.
- Make the experience responsive across desktop, tablet, and mobile.
- Do not publish confidential employee or company information.
- Treat unconfirmed rules as configurable, not fixed requirements.

## Competition model — confirmed 2027-01-01
- Publish only Season 01 (Jan–Mar 2027). Preserve the internal multi-season data architecture and historical data; do not publish annual planning or annual prize totals. Points reset each season.
- Season 01 has six different games, one every two weeks. Rounds 1–5 are regular games; Round 6 is a new Grand Final game exclusively selected by the organiser. Publish games and exact dates only after organiser confirmation.
- Planned RM500 season-only prize pool: champion RM300, runner-up RM150, third RM50. No single-round cash awards, cash attendance award, best-improvement award, Hall of Fame, lottery or elimination. Retain the 20-point completion bonus only. Prizes are conditional and not guaranteed until verified and confirmed; see online terms.
- Normal placement points: 1–10 = 100,90,80,70,60,50,40,30,20,10; 11+ = 5 for verified participation; absence = 0 Arena Points for the missed match, no placement or participation credit. Never include an absent player as a verified finisher. Grand Final ×2. Average the points for occupied tied places. Calculate season total as best four of first five + final points + 20 for all six valid results (maximum 620). Season ties compare total firsts, seconds, thirds, then organiser-run tie-break. Confirm prize ties before payout. Never declare a champion before all six results and adjudication are complete.
- Unlimited practice; default unlimited official attempts, highest verified score, unless game-specific rules override. Preserve Flappy Bird's confirmed one-week practice and three official in-person rounds on mobile phones only (computers and laptops prohibited); organiser still determines raw game score aggregation.
- **The Underdog’s Choice / Battlefield Selector:** lowest-ranked eligible verified finisher from each of Rounds 1–4 selects the next regular game (Rounds 2–5 only); the organiser alone selects Round 6. For each player selection, provide three organiser-approved unplayed options. Require ≥3 valid official attempts. One privilege per player per season; skip prior recipients and disqualified/nonparticipating players. Resolve lowest-place ties fairly with organiser adjudication. Give 24 hours after notification; if no eligible recipient or time expires, organiser chooses. Avoid humiliating labels. Publish choices only from official records; prevent deliberate underperformance with evidence-based review.
- A personally initiated, free and voluntary competition, independent of all companies and employers; no company funding, sponsorship, endorsement, administration or liability. Participation has no employment effect. Publish independent-event and prize terms on homepage and invitation before acceptance.
- Organiser may make reasonable announced temporary or prospective rule/event changes, including adjustments to unconfirmed prizes for genuine operational, safety, financial or uncontrollable circumstances. Confirmed awards are to be honoured under announced terms subject to applicable law; avoid absolute liability waivers and arbitrary retroactive changes. See the detailed terms in index.html and docs/SEASON-01-RULES.md.
- Maintain a candidate game pool; remove chosen games and add new ones, varying skill types for fairness. Keep selection and score publication admin-only. See `docs/SEASON-01-RULES.md` for running the policy, data entry and edge cases.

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
1. Home — concise Season 01 intro, RM500 prize pool, current game, actual announced timeline, Battlefield Selector and collapsed competition terms.
2. Ranking — only when verified S01 results exist; standings, gaps to next rank, score report and published selector.
3. Competitors — only when official active players exist.
4. Challenge details — entered from the game card, not a main nav item.
- Only Home, Ranking and Competitors in primary navigation. No Hall of Fame or public season picker. Preserve approved red-white brush logo, dark shell, game-specific colors and invitation registration flow.

## Data model direction
Initial prototype may use Google Sheets as a managed source. Suggested logical tables:
- Players: stable player ID, display name, optional team or department, optional avatar URL, active status.
- Seasons: season ID, year, quarter, start date, end date, status, prize pool.
- Matches: match ID, season ID, round order (legacy week field), title, description, rules, tutorial URL, scheduled date, status; optional selectorPlayerId, selectionOptions, selectionDeadline, selectionStatus, selectedGame.
- Results: match ID, player ID, placement, points, result status, optional attemptCount and selectorEligible.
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
- Provide loading and error states for data-driven components. Hide data-dependent public navigation until official data exists: Competitors needs at least one active official player, Rankings needs a verified published result; Hall of Fame is never in public navigation. Never expose other seasons in public pages. Direct visits to unavailable pages return to Home only after a successful live-data response confirms the absence of data.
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

- Use the shared red-and-white brush wordmark throughout public pages and invitation. Keep public copy short, action-led and consistent with the published season; retain complete competition terms and explicit photo consent. Keep registration form copy aligned with the published season without changing question titles or consent answer.
