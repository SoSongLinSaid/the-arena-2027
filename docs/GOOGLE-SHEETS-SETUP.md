# Google Sheets + Apps Script Setup

## Goal

Use one private Google Spreadsheet as the organiser's data editor. A read-only Apps Script web app exposes published data to THE ARENA website.

No separate admin account system is required. The Google account that owns the spreadsheet is the only editor.

The public Season 01 website has a planned RM500 personal prize pool for the final podium only, subject to published terms. The public prize policy is set in the website; existing prize fields remain compatible. The legacy match `week` column is a 1–13 ordering slot, not a weekly scheduling requirement. No new columns or Apps Script deployment are required for the quarterly change.

## 1. Create the spreadsheet

Create a new Google Spreadsheet named **THE ARENA 2027 — Competition Data**.

Keep sharing restricted. Do not enable "Anyone with the link can edit".

Create these tabs with the exact names and header rows:

| Tab | Header columns |
|---|---|
| competition | name, year, tagline, currency, annualPrizePool, prizeAllocationStatus |
| seasons | id, quarter, label, startMonth, endMonth, status |
| players | id, displayName, department, avatarUrl, active, recordType |
| matches | id, seasonId, week, title, description, rules, tutorialUrl, scheduledAt, status, recordType |
| results | matchId, playerId, placement, points, status, recordType (optional public columns: round1, round2, round3, gameScore) |
| awards | id, seasonId, playerId, title, description, status |
| scoring | status, pointsByPlacement, tieBreakers |

Use one row in competition and scoring. Use TRUE/FALSE in the players active column. In matches, separate multiple rule items with a pipe character, for example: `Rule one | Rule two`. Store scoring JSON fields as valid JSON text.

Do not copy the fictional demo names or demo scores into the live sheet as official data.

## 2. Add Apps Script

1. Open the spreadsheet.
2. Select **Extensions → Apps Script**.
3. Replace the starter code with the contents of `apps-script/Code.gs`.
4. Save the project.

The script is bound to the spreadsheet and exposes only a GET endpoint. It publishes Season 01 only, allows only approved fields, preserves the registration responder URL, and filters drafts, other-season records and unpublished or inactive related records. Private Sheet data is not changed.

## 3. Deploy the read-only endpoint

1. In Apps Script, select **Deploy → New deployment**.
2. Choose **Web app**.
3. Set **Execute as** to your account.
4. Set access to the broadest audience allowed by your organisation's policy. If the site is intended for company-only use, do not select public access until company access requirements have been confirmed.
5. Deploy and complete Google's authorization flow.
6. Copy the Web app URL ending in `/exec`.

The public endpoint is read-only, but anyone who can access it can read the published response. The script supports JSONP using a simple callback name in the `prefix` query parameter so a browser can load the response without relying on cross-origin fetch. JSONP executes returned JavaScript, so use it only for non-sensitive, public-approved data. Only put public-approved information in the published dataset.

For an existing live installation, save the revised `Code.gs` without modifying `Registration.gs`, then choose **Deploy → Manage deployments**, edit the existing web app, select **New version**, and deploy. Keep the existing `/exec` URL and access configuration; a GitHub commit alone does not update Apps Script.

## 4. Test the endpoint

Open the `/exec` URL in a browser. It should return JSON containing competition, seasons, active players, published matches, published results, awards, scoring, and publication metadata.

Check that:
- Only Season 01 is present; no annual prize or future season data is returned.
- The existing `competition.registrationUrl`, if configured, is unchanged.
- Draft matches are absent.
- Results belonging to unpublished matches are absent.
- Inactive players are absent from the public roster.
- No private employee details appear in the response.

## 5. Connect the website

The website uses the deployed `/exec` URL in `arena-data.js` via the JSONP callback. It validates live data and never falls back to fictional results. The local JSON file is a data-contract template only. Use the [Organiser guide](ORGANISER-GUIDE.md) for everyday maintenance; no redeployment is needed after ordinary Sheet changes.

Do not commit private credentials. The public read-only endpoint URL is not a credential, but it should still be treated as the address of the public dataset.

## Maintenance

- Make a copy of the spreadsheet before major updates.
- Enter new match and result records as draft first.
- Review names, placements, points, and duplicate entries.
- Change status to published only after checking the data.
- Keep a dated backup before publishing important results.
