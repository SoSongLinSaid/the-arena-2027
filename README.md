# THE ARENA 2027

**NO MERCY. ONLY RANK.**

An internal department gaming championship platform concept for 2027.

## Project direction
- Four quarterly seasons, approximately 13 weekly matches each.
- Weekly match descriptions, rules, and tutorial videos.
- Individual score tracking and quarterly leaderboards.
- Annual overall standings and Hall of Fame.
- Initial stated annual prize pool: RM1,000.

## Project documentation
- [Project Skill](SKILL.md)
- [Product Requirements](docs/PRODUCT-SPEC.md)
- [Visual Design System](docs/DESIGN-SYSTEM.md)
- [Admin and Data Architecture](docs/ADMIN-ARCHITECTURE.md)
- [Google Sheets Setup](docs/GOOGLE-SHEETS-SETUP.md)

## Data and administration
The first data backend is Google Sheets + Google Apps Script. There is one organiser/admin. The spreadsheet remains private; the Apps Script web app exposes a read-only JSON response containing published public-safe data.

The frontend now uses the deployed read-only Apps Script endpoint on each page load. The local JSON is an empty data-contract template, not a production fallback. See the [Organiser guide](docs/ORGANISER-GUIDE.md) for daily roster, match, results, awards and scoring maintenance.

## Security note
Do not commit employee-sensitive information, credentials, API keys, or private Google Sheets access tokens. A public read-only endpoint must contain only information approved for public display. Confirm company access and hosting requirements before launch.
