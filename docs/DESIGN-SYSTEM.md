# THE ARENA 2027 — Visual Design System

## Creative concept
Dark Cinematic / Underground Championship. The site should feel tense, premium, competitive, and controlled. Avoid copying any specific anime, game, or existing brand.

## Palette
| Name | Hex | Role |
|---|---|---|
| Void | #08090C | Main background |
| Carbon | #14161B | Cards and panels |
| Blood Red | #E32636 | Primary accent |
| Championship Gold | #D7B46A | Winners and prize highlights |
| Chalk | #F2F2F2 | Primary text |
| Ash | #92949C | Secondary text |

## Layout
- Use a strong editorial hero section with a compact season status label.
- Prefer asymmetrical but disciplined grids over generic dashboard tiles.
- Make the current match the primary focal point.
- Use a clear list or timeline to connect announced challenges by season; never fabricate placeholders for unannounced games.
- Keep leaderboard rows dense but readable, with rank and score easy to scan.
- Use consistent spacing, alignment, and card borders.

## Components to design
- Hero / season masthead.
- Current match feature card.
- Match timeline item and completed-match state.
- Prize pool panel.
- Leaderboard row and champion highlight.
- Season selector.
- Tutorial video container.
- Empty, loading, and error states.

## Interaction
- Subtle hover lift or border illumination.
- Red highlight for active match and important actions.
- Gold reserved for champion, podium, and prize information.
- Motion should be short and purposeful; respect reduced-motion settings.

## Responsive behaviour
- Desktop: multi-column editorial layout.
- Tablet: reduce columns and preserve current-match prominence.
- Mobile: single-column flow, compact navigation, horizontally scrollable season selector only when necessary.
- Avoid fixed-width content and clipped score tables.

## Initial design references
Explore current patterns such as dark editorial interfaces, refined neo-brutalism, selective glass surfaces, bento composition, and restrained kinetic typography. Use these as inspiration, not as rigid templates.

## Game themes
Keep navigation, rankings and season branding dark. Match artwork and descriptions follow the featured game. Flappy Bird uses cyan skies, green obstacles, a yellow bird and cream panels. Scope its theme to the opening card and the guide in `flight.css`.
