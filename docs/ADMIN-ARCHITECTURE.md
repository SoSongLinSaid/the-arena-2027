# THE ARENA 2027 — Admin and Data Architecture

## Confirmed decision

Use **Google Sheets + Google Apps Script** for the first production-ready data workflow.

There is exactly one administrator: the organiser. No multi-admin support, role hierarchy, invitations, or editor accounts are required.

Google Sheets is the organiser's private data editor. The public website reads a filtered JSON response from a Google Apps Script web app. The Apps Script endpoint is read-only: it does not accept public writes.

This is the planned architecture. A live spreadsheet and deployed Apps Script endpoint have not yet been created or connected.

## Access model

### Organiser
- Uses their own Google account to open and edit the private spreadsheet.
- Maintains competitors, seasons, matches, results, awards, and scoring policy.
- Controls publication by changing record status to `published`.
- Keeps spreadsheet sharing restricted to their own account.

### Public visitor
- Does not need to sign in.
- Can read only published competition content returned by the Apps Script endpoint.
- Cannot write to the spreadsheet or change publication status.

## Architecture

```text
Organiser's Google Account
          |
          v
Private Google Spreadsheet
          |
          v
Google Apps Script (read-only Web App)
          |
          v
Public JSON endpoint
          |
          v
THE ARENA website
```

The Apps Script web app should execute as the spreadsheet owner and allow public access only to its read-only `doGet` endpoint. Do not implement `doPost`, public edit operations, or a browser-side spreadsheet credential.

Because the public endpoint is intentionally readable, only put information approved for public display in the published fields. Do not store private employee details, personal contact information, or sensitive HR information in the public dataset.

## Spreadsheet tabs and columns

Use the exact tab names and column names below. The first row of each tab is the header row.

### competition
`name, year, tagline, currency, annualPrizePool, prizeAllocationStatus`

One data row.

### seasons
`id, quarter, label, startMonth, endMonth, status`

Four rows for S01–S04.

### players
`id, displayName, department, avatarUrl, active, recordType`

Only public display names and approved department labels. Use `TRUE` or `FALSE` for active.

### matches
`id, seasonId, week, title, description, rules, tutorialUrl, scheduledAt, status, recordType`

Put multiple rules in one cell separated by a pipe character (`|`). Use ISO date/time text for `scheduledAt`. Status should be `draft` or `published`.

### results
`matchId, playerId, placement, points, status, recordType`

Only published rows are returned to the public website.

### awards
`id, seasonId, playerId, title, description, status`

Only published awards are returned.

### scoring
`status, pointsByPlacement, tieBreakers`

One data row. Store `pointsByPlacement` and `tieBreakers` as JSON text. Do not treat the current demo scoring as official until the organiser confirms it.

## Publication rules

- Draft matches and results remain private because the public endpoint filters them out.
- A match must have `status = published` to be returned.
- A result must have `status = published` and its parent match must also be published.
- A player must have `active = TRUE` to appear in the public roster.
- Validate duplicate player IDs, duplicate match/player result pairs, placements, and points before publishing.
- The spreadsheet owner is responsible for reviewing data before changing status to `published`.

## Data migration

- `data/competition.json` remains the development/demo fallback until the live endpoint is connected.
- Do not copy fictional sample names, results, or demo points into the official spreadsheet.
- Replace all sample records with organiser-approved information before public launch.

## Security and operational safeguards

- Keep the spreadsheet private; never enable public edit access.
- Deploy Apps Script as a web app that executes as the spreadsheet owner.
- Expose only the read-only JSON response. Do not add a public write endpoint.
- Do not place OAuth tokens, API secrets, or spreadsheet edit credentials in frontend JavaScript.
- Add only public-safe fields to the response.
- Keep a dated backup copy of the spreadsheet before major result updates.
- Apps Script quotas and Google account deployment restrictions still apply; monitor them if usage grows.

## Implementation sequence

1. Create the private Google Spreadsheet using the documented tabs and headers.
2. Add the Apps Script code from `apps-script/Code.gs`.
3. Deploy the script as a read-only web app and copy its URL.
4. Test that the endpoint returns valid JSON and excludes draft records.
5. Connect the website's data loader to the endpoint, retaining local demo fallback for development.
6. Replace sample data with approved competition data before launch.
