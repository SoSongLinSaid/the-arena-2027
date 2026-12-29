# THE ARENA 2027 — Admin Architecture

## Decision
Use Supabase Auth + PostgreSQL + Row Level Security (RLS) as the proposed backend foundation. Design for multiple administrators from the start, while keeping public competition browsing available without employee login.

This is an architecture decision for the next implementation phase. Supabase has not yet been connected and no live authentication or database is active.

## Access model

### Public visitor
- No login required for published competition content.
- Can read approved competitor profiles, published matches, verified/published results, standings, and awards.
- Cannot create, edit, or delete records.

### Owner
- Full administration access.
- Invite and deactivate administrators.
- Assign or change roles.
- Manage all competition data and publish or unpublish content.
- Review audit history.

### Admin
- Manage competitors, seasons, matches, rules, tutorial links, results, and awards.
- Publish approved content.
- Cannot change the owner or grant owner privileges.

### Editor
- Create and edit draft competitors, matches, rules, and result submissions.
- Cannot publish results or change administrator access.
- Intended for future expansion; can be omitted from the first UI if only Owner and Admin are needed initially.

## Authentication and invitation
- Disable public self-registration.
- Owner invites an administrator by email.
- Invited user completes Supabase Auth sign-in and is assigned an explicit role in the admin membership table.
- Deactivation revokes future access without deleting historical actions.
- Enforce authorization in database RLS policies and trusted server-side operations. Frontend route guards are UX only and are not security controls.
- Never expose the Supabase service-role key, database password, or privileged credentials in browser code.

## Proposed database tables

| Table | Purpose |
|---|---|
| profiles | User display metadata linked to Supabase Auth user ID |
| admin_memberships | User ID, role, active state, invited/created timestamps |
| competition | Competition name, year, currency, annual prize pool |
| seasons | Four quarterly seasons and status |
| players | Public competitor nickname, department, active state |
| matches | Season, week, title, description, rules, tutorial URL, schedule, status |
| results | Match, player, placement, points, verification and publication status |
| awards | Confirmed seasonal and annual awards |
| scoring_policies | Versioned scoring configuration and tie-breakers |
| audit_logs | Actor, action, entity, entity ID, timestamp, and safe change summary |

Use stable UUID primary keys in the database. Existing IDs such as P001 and M001 can be retained as public/business reference codes during migration.

## Publishing workflow
1. Admin or Editor saves a draft.
2. Results are checked for duplicate players, invalid placements, missing participants, and scoring-policy consistency.
3. Admin or Owner marks the submission verified.
4. Admin or Owner publishes it.
5. Public pages read only published records.
6. Every privileged change and publish/unpublish action is recorded in audit_logs.

Do not assume the current demo scoring table is the official scoring policy. Keep scoring configurable and versioned until the organiser confirms the rules.

## Admin modules

### MVP
- Dashboard: season status, draft items, unpublished results, recent activity.
- Competitors: create, edit, activate/deactivate.
- Matches: create weekly match, edit rules and tutorial URL, save draft, publish.
- Results: enter placements and points, validate, verify, publish.
- Admin access: Owner can invite/deactivate Admin accounts and assign roles.
- Audit history: show who changed or published each item and when.

### Later
- Editor role and approval queue.
- Bulk CSV import/export.
- More detailed audit diff history.
- Department-level analytics and award management.

## Data migration
- Treat data/competition.json as the current demo/read-only prototype source.
- Do not migrate fictional sample players, match results, or demo points as official records.
- Import only organiser-approved roster and competition data.
- Preserve the sample dataset separately for development and UI testing.

## Deployment and environment
- Frontend may remain a static site, but privileged operations must call Supabase using user sessions and RLS-protected access, or trusted server-side functions where needed.
- Keep public Supabase URL and anon/publishable key in frontend environment configuration; these are designed for public clients and must be constrained by RLS.
- Keep service-role credentials only in a secure server environment.
- Configure separate development and production Supabase projects when moving toward launch.
- Confirm company access and hosting requirements before publishing real employee information.

## Implementation sequence
1. Confirm Supabase project and authentication method.
2. Create schema, constraints, indexes, and RLS policies.
3. Implement invite-based admin sign-in and role checks.
4. Build Admin UI shell and dashboard.
5. Implement competitor and match management.
6. Implement result validation, verification, and publishing.
7. Connect public pages to published database views or safe read-only queries.
8. Test public access, each admin role, revoked users, and unauthorized write attempts.
