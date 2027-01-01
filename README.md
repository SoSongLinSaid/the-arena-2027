# THE ARENA 2027

**NO MERCY. ONLY RANK.**

An independent, personally organised, invitation-only gaming competition for 2027, unrelated to any company.

## Project direction
- Public Season 01 (Jan–Mar 2027), six different games, one every two weeks.
- Planned RM500 season prize pool: RM300 / RM150 / RM50 season podium only; no regular-round prizes.
- Best 4 of 5 regular rounds + double final + 20 completion points. No attendance or improvement cash awards.
- Battlefield Selector: lowest eligible finisher of rounds 1–4 chooses the next regular game; Grand Final exclusively organiser-selected.
- Preserve private multi-season architecture, historical data, existing Google Sheets and read-only API.

## Project documentation
- [Project Skill](SKILL.md)
- [Product Requirements](docs/PRODUCT-SPEC.md)
- [Visual Design System](docs/DESIGN-SYSTEM.md)
- [Admin and Data Architecture](docs/ADMIN-ARCHITECTURE.md)
- [Google Sheets Setup](docs/GOOGLE-SHEETS-SETUP.md)

## Data and administration
The first data backend is Google Sheets + Google Apps Script. There is one organiser/admin. The spreadsheet remains private; the Apps Script web app exposes a read-only JSON response containing published public-safe data.

The frontend now uses the deployed read-only Apps Script endpoint on each page load. The local JSON is an empty data-contract template, not a production fallback. See the [Organiser guide](docs/ORGANISER-GUIDE.md) for daily roster, match, results, awards and scoring maintenance.

## Season 01 policy and data visibility
The policy is defined in `ArenaData.prizePolicy` and `data/competition.json`. See [Season 01 Rules & Operations](docs/SEASON-01-RULES.md). Home shows published games only, and the previous round's selector decision when supplied by the organiser. Ranking and Competitors are visible only when S01 official results or active players exist. No public Hall of Fame, annual prize or future-quarter information. API failures do not redirect or fabricate data.

## Security note
Do not commit employee-sensitive information, credentials, API keys, or private Google Sheets access tokens. A public read-only endpoint must contain only information approved for public display. Confirm company access and hosting requirements before launch.


## Challenger invitation and self-registration
A separate [invitation page](invite/) introduces the competition and links to the official website before registration. Once the owner activates the private Google Form, its responder URL is supplied through the existing public read-only competition record. [Registration and Avatar Forge setup](docs/REGISTRATION-SETUP.md) explains the private triggers, consent, queue, paid image-edit configuration and verification. No existing rankings or game pages are changed.
