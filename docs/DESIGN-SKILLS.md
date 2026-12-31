# THE ARENA 2027 — Design Skills Workflow

## Purpose
Use established design skills as practical design and implementation aids while keeping THE ARENA's approved visual identity authoritative.

**Approved direction:** Dark Cinematic Esports Tournament.
External skills provide methods and critique. They do not override the product brief, brand palette, accessibility requirements, or owner decisions.

## Skill roles
| Skill | Project responsibility | When to use |
|---|---|---|
| Anthropic Frontend Design | Visual concept, typography, layout planning, and deliberate frontend implementation | Before designing a new page or major section |
| UI UX Pro Max | Design-system research, UI patterns, typography and palette options, UX heuristics | When comparing patterns or defining reusable UI |
| Emil Kowalski Skills | Motion design, interaction feedback, animation timing and performance | When a component genuinely benefits from motion |
| Impeccable | Design critique, accessibility/responsive audit, visual polish and consistency | After a page or major component is implemented |

## Installation in Codex
Install these in the local project environment from the repository root. Review each upstream repository's current instructions before running commands; upstream install procedures can change.

### Anthropic Frontend Design
Upstream: https://github.com/anthropics/skills
Use the Skills CLI to add the `frontend-design` skill from the Anthropic skills repository. Confirm the installed skill is visible in Codex's `/skills` list.

### UI UX Pro Max
Upstream: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
Follow the current installation instructions in the upstream README. Confirm the installed skill and any required local search/data dependencies before using it.

### Emil Kowalski Skills
Upstream: https://github.com/emilkowalski/skills
```bash
npx skills@latest add emilkowalski/skills
```
Use the installed skill that best matches the task, such as `emil-design-eng` or `improve-animations`.

### Impeccable
Upstream: https://github.com/pbakaus/impeccable
```bash
npx impeccable install
```
Then restart/reload Codex and run `$impeccable init`. Review generated project context before accepting changes.

## Mandatory design guardrails
1. Keep the visual language Dark Cinematic: near-black arena environments, controlled red accents, restrained championship gold, dramatic lighting, and strong editorial composition.
2. Do not drift into neon cyberpunk, livestream overlays, luxury-gold premium branding, or brutalist underground styling.
3. Use real competition content and clear information hierarchy. Do not invent players, results, dates, or prize allocations.
4. Prefer one memorable visual focal point per screen. Avoid generic grids of identical rounded cards.
5. Motion must communicate state or reinforce a meaningful moment. Respect `prefers-reduced-motion`.
6. Keep mobile layouts deliberate; do not simply shrink desktop layouts.
7. Maintain contrast, keyboard focus, semantic HTML, and readable score/rank information.
8. External skill suggestions are recommendations, not permission to change confirmed product decisions.

## Page workflow
1. Read `SKILL.md`, `docs/PRODUCT-SPEC.md`, and `docs/DESIGN-SYSTEM.md`.
2. Use Frontend Design to propose a compact page-specific design plan before coding.
3. Use UI UX Pro Max to research relevant patterns and compare options against the brief.
4. Implement the page using reusable, responsive components.
5. Use Emil Kowalski skills only for meaningful motion and interaction.
6. Run Impeccable critique/audit and fix high-priority findings.
7. Check desktop and mobile, keyboard navigation, reduced motion, loading/empty/error states.
8. Update design documentation when a reusable decision changes.

## First implementation target: Home
- Cinematic season masthead and THE ARENA 2027 identity.
- Invitation-friendly competition explanation and current announced challenge as the primary content.
- Match rules/tutorial entry point.
- Season progress and match timeline.
- Prize-pool information, using only confirmed values.
- Leaderboard preview with a clear route to full standings.

Do not fabricate live results. Until real data is connected, label sample content clearly as demonstration data.

## Source references
- https://github.com/anthropics/skills
- https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- https://github.com/emilkowalski/skills
- https://github.com/pbakaus/impeccable