# THE ARENA 2027 — Homepage Design Blueprint

## Design brief
Create a cinematic esports competition homepage for a personally organised independent tournament unrelated to any company. It should feel like entering a live arena before a major match: dramatic, focused, and competitive. It must remain readable and usable as a real information website.

**Brand line:** THE ARENA 2027
**Tagline:** NO MERCY. ONLY RANK.
**Direction:** Dark Cinematic Esports Tournament

## Visual concept
Use a near-black arena environment with a subtle photographic or rendered stadium atmosphere, controlled red light, and restrained metallic highlights. The page should have one dominant hero composition, not a wall of dashboard cards. Keep the content editorial and information-led.

### Colour tokens
| Token | Hex | Application |
|---|---|---|
| Void | #08090C | Page background |
| Carbon | #14161B | Secondary surfaces |
| Blood Red | #E32636 | Active match, primary CTA, live status |
| Championship Gold | #D7B46A | Champion and confirmed prize details only |
| Chalk | #F2F2F2 | Main typography |
| Ash | #92949C | Supporting text and metadata |

Use red as a signal, not a full-page wash. Gold must not become a second primary accent.

## Typography direction
- Display: condensed, heavy sans-serif for the event title and section headlines.
- Interface/body: neutral contemporary sans-serif with strong small-size legibility.
- Scores: tabular numerals; use monospaced numerals only where they improve comparison.
- Avoid using all-caps for every label. Reserve uppercase for the brand title, match identifiers, and short status markers.

## Desktop composition (conceptual wireframe)
```text
+------------------------------------------------------------------+
| THE ARENA 2027        SEASON 01     MATCHES     LEADERBOARD      |
+------------------------------------------------------------------+
|                                                                  |
|  NO MERCY. ONLY RANK.                  [ARENA / LIGHT / SMOKE]   |
|  THE ARENA 2027                                                  |
|  Play games. Earn Arena Points.       CURRENT SEASON / STATUS     |
|  [HOW IT WORKS]                        [VIEW CHALLENGES]           |
|                                                                  |
+------------------------------------------------------------------+
| HOW TO PLAY: ACCEPT INVITE / COMPETE / EARN POINTS & WIN          |
+------------------------------------------------------------------+
| CURRENT CHALLENGE                                                |
| [Match title + short description]       [RULES] [WATCH GUIDE]     |
+--------------------------------------+---------------------------+
| SEASON TIMELINE                      | PRIZE POOL                |
| Announced challenge list              | Planned RM500           |
| Actual game names and status          | Season 01 only             |
| No empty weekly placeholders          | Season podium              |
+--------------------------------------+---------------------------+
| LEADERBOARD PREVIEW                                              |
| RANK       COMPETITOR                         POINTS              |
| 01         [Published name]                   [Score]             |
| 02         [Published name]                   [Score]             |
| 03         [Published name]                   [Score]             |
| [VIEW FULL LEADERBOARD]                                          |
+------------------------------------------------------------------+
```

Season 01 has a planned RM500 personal prize pool, split RM300 / RM150 / RM50 for the season podium only, subject to the published prize conditions.

## Content hierarchy
1. Brand and current season identity.
2. Invitation-friendly explanation of how to join, play and win.
3. Actual announced Season 01 challenge list and selectable game details.
4. Planned season-only prize breakdown and clear terms link.
5. Leaderboard preview.

## Interaction and motion
- Page entry: one restrained reveal of the hero title and key match information; avoid animating every section.
- Current match CTA: clear hover, focus, and pressed states.
- Timeline: distinguish completed, current, and upcoming matches with text and shape as well as colour.
- Leaderboard: score or rank change animation only when updated data is actually received.
- Respect `prefers-reduced-motion`; no essential information may depend on animation.

## Responsive behaviour
- Desktop: asymmetric hero with strong text/image balance; timeline and prize information may sit side by side.
- Tablet: reduce the hero split and stack supporting modules when needed.
- Mobile: single-column reading order; keep the current match CTA near the top; use compact navigation; avoid horizontal page overflow.
- Leaderboard must remain readable without forcing a wide table. Reflow to rank/name/score rows on narrow screens.

## Data and content rules
- Do not invent match titles, match dates, players, scores, ranks, winners, or prize breakdowns.
- If the data source is not connected, use clearly labelled demonstration content or neutral placeholders.
- Display only the planned Season 01 prize policy, with conditions. Do not display annual totals.
- Keep any employee-identifying information within the approved publication policy.

## Acceptance checklist
- The first screen clearly communicates THE ARENA 2027 and the current competition state.
- The current match is visually dominant and its next action is obvious.
- Red and gold are used selectively and consistently.
- No cyberpunk neon, livestream overlay, luxury championship, or brutalist styling.
- Desktop and mobile layouts both feel intentionally designed.
- Keyboard focus, contrast, reduced motion, and empty/loading/error states are covered.
