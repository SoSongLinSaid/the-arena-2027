# THE ARENA — Challenger Invitation + Avatar Forge

## Status and design

- Public invitation: https://sosonglinsaid.github.io/the-arena-2027/invite/
- Explore opens the existing home page in a new tab, preserving the invitation. The existing data-driven Competitors, Rankings and Hall of Fame remain unchanged.
- RM1,000 total programme budget is four independent RM250 quarter champion prizes, not RM1,000 paid to one winner.
- The Accept button reads `competition.registrationUrl` from the existing live, read-only API. It is intentionally inactive until the actual registration form is published and connected. No placeholder form or fabricated registrations.
- Registration does not change the six-column players schema: id, displayName, department, avatarUrl, active, recordType.
- This is an owner-operated setup. Google Forms and the script editor must be signed in as the owner. The code repository itself cannot execute Apps Script or create a file-upload question. The one-time setup below does that.
- No API key, uploaded photo, responder ID or private spreadsheet ID belongs in the public GitHub repository.

## Part 1 — Install the private registration script (one time)

1. Open the existing **THE ARENA 2027 — Competition Data** spreadsheet, as its owner.
2. Select **Extensions → Apps Script**. Keep the existing `Code.gs` and its `doGet` intact. Do not replace it.
3. Click **+ → Script**, name the new file `Registration`, paste the complete contents of [Registration.gs](../apps-script/Registration.gs) and save. The script is intended to be in this existing spreadsheet-bound project.
4. Select **arenaPrepareRegistration** in the function dropdown and click Run. Review and grant the Forms, Sheets, Drive and trigger permissions from your own Google account. It creates a private queue tab and private Forge output folder, and creates an unpublished registration form. Re-running avoids duplicate creation normally. Read the execution log for the form EDIT URL.
5. Open that edit URL. Add a question exactly named **Profile Photo** of type **File upload**. Set maximum 1 file, only Image, maximum 10 MB, Required. The worker accepts JPEG, PNG and WebP; tell users to choose one of these (not HEIC). Move the question before the consent question. Google Forms requires a Google login for uploads.
6. Review the consent text and make sure upload storage remains private. Review company policy before opening registration because the display name, department and generated avatar will be publicly visible. Do not enable public response-summary access. Publish the form for the intended invited responders; if the intended colleagues lack company Google accounts, use Google Forms responder access appropriate for personal Google accounts and test it as a non-owner. Do not share the private spreadsheet.
7. Back in Apps Script, run **arenaActivateRegistration**. It validates all five form questions, installs one form submit trigger and one 5-minute Forge worker, and stores the published form's responder URL in the competition tab. No new API deployment is needed because the current read-only API already reads competition sheet columns dynamically; verify that the published API actually returns registrationUrl before distributing the invitation.
8. Open the invitation and click Break the Seal. Confirm both links work: Explore opens the home page and Accept opens the actual respondent form. If the form was published before activation, run **arenaRecoverResponses** once to import any missed responses.

## Part 2 — Test registration before enabling paid AI

- Submit a genuine test with your own display name, department and a JPEG/PNG/WebP. Use the real responder UI, not a programmatic FormResponse.submit (which does not fire the installable trigger).
- Check the private `_registration_queue` tab; the state should become PENDING. Check `players` for an active official row with the exact name and department. Its avatarUrl is empty initially; the existing site uses the initials fallback. Reload Home and verify Competitors appears, and that Rankings and Hall of Fame are still hidden if no official results exist.
- A second submission with the same normalized name and department is flagged DUPLICATE, never overwrites an existing player. An administrator must resolve people who share the same name and department. Missing consent or unsupported images are rejected. A submitted Form response is not itself proof of a successful roster insert; review the private queue.
- Run `arenaRecoverResponses` for trigger recovery; it is idempotent by response ID. Do not add confidential employee data to the public roster. No fake test competitors should remain active when distributing to colleagues; mark test rows inactive.

## Part 3 — Turn on automatic AI (requires separate service accounts/API billing)

1. Obtain an OpenAI API key with image-edit access and a Cloudinary cloud/API key/API secret. ChatGPT Plus does not include OpenAI API usage. Review both providers' usage costs, privacy policies and your company's consent requirements. No paid calls are made by default.
2. In the private Apps Script project, open **Project Settings → Script Properties**. Add these keys (never paste actual secrets into GitHub, the Sheet or public HTML):

| Property | Value |
|---|---|
| OPENAI_API_KEY | Your OpenAI API key |
| ARENA_IMAGE_MODEL | gpt-image-2.5-flare (or a verified compatible GPT Image model) |
| CLOUDINARY_CLOUD_NAME | Your Cloudinary cloud name |
| CLOUDINARY_API_KEY | Your Cloudinary API key |
| CLOUDINARY_API_SECRET | Your Cloudinary API secret |
| ARENA_AI_DAILY_LIMIT | 10 (integer 1–50; image-generation calls/day, not a monetary cap) |
| ARENA_AI_ENABLED | true, only after all settings and permission/consent checks |

The spreadsheet, form and Forge folder IDs are saved by preparation automatically. The worker uses an image edit with the uploaded portrait, selecting an original character outfit from the predefined styles, replaces the background, and asks the model to preserve recognizable facial features. It stores a private generated copy and uploads only the new image to signed Cloudinary hosting. The resulting 512×512 delivery URL is written to avatarUrl. Generated results vary and should be reviewed for quality. The raw photo is never written to the public roster or sent to Cloudinary. OpenAI receives the raw photo for the requested transformation.

3. Run **arenaForgeTick** manually for your consented test registration, or allow the installed trigger to run. Verify COMPLETE in the queue, a HTTPS Cloudinary URL in players.avatarUrl and the avatar on the Competitors page. One job is processed per 5-minute tick, subject to Apps Script quotas and provider availability. Existing private generated output is reused if hosting fails.
4. On FAILED, inspect configuration/permissions and the stage in lastError. Only after resolving it, change that queue row's state to PENDING to retry. A stale PROCESSING job becomes FAILED after 20 minutes. A retry can incur another image-generation charge if no generatedFileId was saved. Use ARENA_AI_ENABLED=false to pause processing while keeping registration active. Set provider budget/usage limits and monitor consumption; a public link can be forwarded.

## Administration and privacy

- The existing API is public, read-only. It exposes the roster's six columns and the public responder link, not the private queue tab. Keep the spreadsheet, Forms responses and Forge folder owner-only.
- Google Forms sign-in and one response per Google account limit casual duplicate submissions, but are not employee authentication. A forwarded link may admit uninvited people; remove invalid entries and close registration when done.
- To withdraw a registration: make the player inactive, stop/reject any pending jobs, delete their Cloudinary generated asset using the private dashboard (asset ID arena-2027/<player ID>), remove their raw Forms upload and private generated copy, and handle any retained Forms response/queue data per organiser policy. Check for an in-flight worker before deletion; it may finish an upload. Do not delete a player row that is referenced by official results without making an explicit archival decision.
- Run **arenaCloseRegistration** to turn off receiving new responses and clear the public button; existing registration and scores remain intact.
- The private queue may store response IDs and original file IDs; do not share/export it publicly. Configure a retention period appropriate to your organisation, and delete photos after that period if no longer needed.
- If the existing public endpoint ever changes to an explicit allowlist, add registrationUrl to the public competition allowlist only; do not add registration queue fields.
- The public invite is separate from the main site, so adding it does not expose a sign-up entry on the homepage or change the auto-hide behavior.

## Reference

- Apps Script forms: https://developers.google.com/apps-script/reference/forms/form
- Installable triggers: https://developers.google.com/apps-script/guides/triggers/installable
- OpenAI image edits: https://platform.openai.com/docs/api-reference/images/createEdit
- Cloudinary signed uploads: https://cloudinary.com/documentation/upload_images
