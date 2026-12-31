# THE ARENA 2027

**NO MERCY. ONLY RANK.**

An internal department gaming championship platform concept for 2027.

## Project direction
- Four independent quarterly seasons with a flexible, organiser-announced challenge schedule.
- Challenge descriptions, rules, and tutorial videos.
- Individual score tracking and quarterly leaderboards.
- Quarterly-only standings, a separate champion each quarter, and a cross-season game-by-game Hall of Fame.
- Confirmed prize allocation: RM250 to each season champion (RM1,000 total). No annual final or points carry-over.

## Project documentation
- [Project Skill](SKILL.md)
- [Product Requirements](docs/PRODUCT-SPEC.md)
- [Visual Design System](docs/DESIGN-SYSTEM.md)
- [Admin and Data Architecture](docs/ADMIN-ARCHITECTURE.md)
- [Google Sheets Setup](docs/GOOGLE-SHEETS-SETUP.md)

## Data and administration
The first data backend is Google Sheets + Google Apps Script. There is one organiser/admin. The spreadsheet remains private; the Apps Script web app exposes a read-only JSON response containing published public-safe data.

The frontend now uses the deployed read-only Apps Script endpoint on each page load. The local JSON is an empty data-contract template, not a production fallback. See the [Organiser guide](docs/ORGANISER-GUIDE.md) for daily roster, match, results, awards and scoring maintenance.

## Quarterly competition policy
The confirmed 2027 prize allocation is defined in `ArenaData.prizePolicy` and mirrored in the public announcement and JSON template; legacy live Sheet allocation metadata may still be pending. No Sheet schema or Apps Script redeployment is required. Match dates, game count, placement points and tie-break rules remain organiser-managed. The public calendar shows only announced games; existing `week` values are ordering slots, not a commitment to play every week.

## Automatic page visibility
The public navigation is data-driven. Competitors appears only when an active official player exists, Rankings when a valid published result exists (including zero points), and Hall of Fame when a published top-five record exists. The homepage ranking preview appears only for a season with ranked competitors. Empty pages are hidden by default, and direct links to confirmed-empty pages return to Home. An API failure does not trigger a redirect; the existing data-unavailable message remains available. New official data automatically enables the relevant pages on the next page load.

## Security note
Do not commit employee-sensitive information, credentials, API keys, or private Google Sheets access tokens. A public read-only endpoint must contain only information approved for public display. Confirm company access and hosting requirements before launch.


## Challenger invitation and self-registration
A separate [invitation page](invite/) introduces the competition and links to the official website before registration. Once the owner activates the private Google Form, its responder URL is supplied through the existing public read-only competition record. [Registration and Avatar Forge setup](docs/REGISTRATION-SETUP.md) explains the private triggers, consent, queue, paid image-edit configuration and verification. No existing rankings or game pages are changed.
