# Product Requirements Document

## Tebessa Event Hub and AI Startup Ideas DZ

**Status:** Draft  
**Date:** 2026-11-06  
**Product owner:** To be assigned  
**Platforms:** Responsive web application; desktop and mobile browsers

## 1. Product summary

Tebessa Event Hub is a multilingual university community platform for discovering
and managing campus events, tracking attendance, and supporting student and
faculty entrepreneurship. It also includes AI Startup Ideas DZ, a searchable
catalogue of verified startup and deep-technology project ideas, with an AI
assistant to help users explore and assess an idea.

The product serves public visitors, students, teachers, alumni, enterprises,
event organizers, lab staff, and administrators. Neon PostgreSQL is the
application database. The public startup catalogue is stored in the existing
`startups` table and is distinct from app-user and app-document tables.

## 2. Problem and opportunity

University communities need a central, reliable place to find relevant events,
participate in them, and connect with people and projects. Founders need
discoverable project ideas and a practical way to explore feasibility in the
Algerian context. Administrators need tools to manage participation and
entrepreneurship programs without relying on disconnected manual processes.

The product brings these experiences together and makes them available in
Arabic, French, and English.

## 3. Product goals

1. Make upcoming university events easy to discover and register for.
2. Provide organizers with dependable event attendance and participation data.
3. Give students and faculty a useful path to submit and develop startup
   projects.
4. Make a large verified startup-ideas catalogue searchable, filterable, and
   browsable with pagination.
5. Provide an AI mentor that grounds project-specific guidance in the selected
   catalogue record and is transparent about uncertainty.
6. Give administrators role-appropriate tools to operate the platform.
7. Keep user identity, authorization, and application data in the Neon-backed
   service rather than in browser-only storage.

## 4. Non-goals

- Migrating historical Firebase data as part of this product specification.
- Replacing or modifying the source datasets' verification process.
- Guaranteeing business, legal, financial, or market outcomes from AI responses.
- Building native iOS or Android applications.
- Exposing database credentials or AI provider keys to the browser.
- Automatically granting privileged roles during self-service registration.

## 5. Users and roles

| Persona / role | Primary needs |
|---|---|
| Public visitor | Browse events, startup ideas, domains, and public project details. |
| Student | Register for events, explore ideas, submit a project, join a team, and manage their profile. |
| Teacher / faculty member | Discover events and ideas, mentor or join projects, and collaborate with students. |
| Alumni | Explore opportunities and publish or respond to marketplace offers. |
| Enterprise | Publish services, review student requests, and manage agreements. |
| Event organizer | Support event operations when explicitly authorized by an administrator. |
| Lab staff | Manage permitted laboratory inventory workflows. |
| Faculty / college leadership | Review relevant users, projects, participation, and analytics within their scope. |
| Administrator | Manage users, events, projects, invitations, content, and platform operations. |

Authorization must be enforced by server-side handlers. UI visibility alone is
not an authorization control. Faculty-scoped roles must not gain access to data
outside their assigned faculty.

## 6. Core user journeys

### 6.1 Find and attend an event

1. A visitor browses upcoming events and filters by category.
2. A signed-in user opens an event, reviews date, location, capacity, and
   materials, and registers.
3. At the event, authorized staff use the QR attendance workflow to record
   check-in and check-out.
4. The user and administrators can review relevant registration or attendance
   information according to their permissions.

### 6.2 Explore a startup idea

1. A visitor opens AI Startup Ideas DZ or the startup directory.
2. The visitor searches or filters by text, domain, country, priority, year, or
   buildability.
3. The visitor pages through results and opens a project detail or brief.
4. The visitor may ask the AI assistant general questions or ask for help with a
   selected project.
5. The assistant uses the selected verified record as context and avoids
   inventing project facts.

### 6.3 Submit and manage a project

1. An eligible signed-in user submits a project with team, department, project
   type, and description.
2. The project enters a pending review state.
3. An administrator reviews and approves or rejects the submission.
4. Authorized project members manage permitted profile fields and invitations.

### 6.4 Create a user account

1. A person registers with a self-service role and valid profile information.
2. The system stores a password hash, not a plaintext password.
3. The account remains pending until approved or activated by an administrator.
4. Only active accounts can authenticate. Privileged roles require administrator
   assignment.

## 7. Functional requirements

### 7.1 Authentication and account management

- **FR-AUTH-1:** Support email/password sign-in using NextAuth credentials.
- **FR-AUTH-2:** Store user credentials and profiles in Neon PostgreSQL; hash
  passwords using an approved password-hashing algorithm.
- **FR-AUTH-3:** Support account states: pending approval, active, and disabled.
- **FR-AUTH-4:** Permit self-service registration only for approved
  self-service roles. Elevated and administrative roles must be assigned by an
  administrator.
- **FR-AUTH-5:** Provide authenticated profile and password-management flows.
- **FR-AUTH-6:** Rate-limit authentication and registration endpoints and
  protect state-changing requests against cross-origin requests.
- **Acceptance:** Pending and disabled accounts cannot sign in; unauthorized
  clients cannot change account data or roles.

### 7.2 Events and registrations

- **FR-EVENT-1:** Display upcoming events with title, description, date, time,
  location, category, capacity, and optional materials and images.
- **FR-EVENT-2:** Support category filtering and event detail pages.
- **FR-EVENT-3:** Allow authorized users to create, edit, and remove events.
- **FR-EVENT-4:** Allow authenticated users to register for and cancel their own
  event registrations.
- **FR-EVENT-5:** Prevent duplicate registrations for the same user and event.
- **FR-EVENT-6:** Display registration count and remaining capacity where
  capacity is configured.
- **FR-EVENT-7:** Do not expose other users' registration details to a
  non-privileged visitor.
- **Acceptance:** Public event discovery works without exposing private
  registrations; event changes and registration writes are validated and
  permission-checked server-side.

### 7.3 QR attendance

- **FR-ATT-1:** Provide a mobile-friendly QR scanning workflow for event
  attendance.
- **FR-ATT-2:** Record event, attendee, timestamp, and check-in/check-out state.
- **FR-ATT-3:** Restrict attendance record access and mutation to the attendee
  and authorized staff.
- **FR-ATT-4:** Provide administrators with event attendance views and
  participation summaries.
- **Acceptance:** A successful scan records a durable server-side entry; camera
  or network failures are shown to the user without falsely reporting success.

### 7.4 Startup projects and teams

- **FR-PROJ-1:** Allow eligible users to submit projects with required
  description, department, project type, and team members.
- **FR-PROJ-2:** Keep new submissions in a pending-review state until
  administrator action.
- **FR-PROJ-3:** Allow administrators to review, approve, or reject submissions.
- **FR-PROJ-4:** Allow authorized team members to update permitted project
  details and view project status.
- **FR-PROJ-5:** Support invitations to join a project with explicit pending,
  approved, accepted, rejected, or revoked states as appropriate to the
  workflow.
- **FR-PROJ-6:** Enforce team-size limits and membership authorization
  server-side.
- **Acceptance:** A non-member cannot edit a project or alter its approval
  state; project ownership and membership cannot be changed through arbitrary
  client payloads.

### 7.5 AI Startup Ideas DZ catalogue

- **FR-CAT-1:** Browse the public verified project catalogue independently from
  app-user and event records.
- **FR-CAT-2:** Display accurate total-result counts and paginated result pages.
- **FR-CAT-3:** Support search and filters for domain, country, priority, year,
  and buildability, plus supported sorting options.
- **FR-CAT-4:** Provide domain, map, comparison, saved-item, data-export, and
  project-detail experiences where available.
- **FR-CAT-5:** Exclude unverified and explicitly duplicate records from public
  catalogue queries according to the existing publication rules.
- **FR-CAT-6:** Ensure database errors are observable and do not silently
  present a small sample dataset as the full catalogue.
- **FR-CAT-7:** Keep the AI hub, directory, domain, project-detail, map,
  comparison, saved-item, data, collaboration, and digest pages within one
  consistent startupHUB AI shell, with working navigation back to the hub.
- **Acceptance:** With the production dataset available, the directory total
  matches the count of eligible verified records in Neon; pagination returns
  distinct, stable result pages.
- **Acceptance:** AI-catalogue routes share the hub navigation and visual
  treatment; “How it works” and “Ask AI” reach their hub sections from any
  catalogue route.

### 7.6 AI assistant

- **FR-AI-1:** Provide a streaming chat assistant for general startup guidance
  and selected-project questions.
- **FR-AI-2:** For selected-project conversations, pass only the relevant
  verified project record as project context.
- **FR-AI-3:** Support Arabic, French, and English responses.
- **FR-AI-4:** Validate message shape and length, apply request rate limits, and
  keep provider credentials server-side.
- **FR-AI-5:** Clearly communicate missing information and uncertainty; do not
  present advice as legal, financial, or market certainty.
- **Acceptance:** If the AI provider is not configured or unavailable, return
  an explicit error state rather than a fabricated or success-shaped response.

### 7.7 Marketplace and contracts

- **FR-MKT-1:** Allow supported user roles to publish service offers or requests.
- **FR-MKT-2:** Allow users to browse public offers and manage their own offers.
- **FR-MKT-3:** Allow an eligible enterprise to initiate an agreement in
  response to a student request.
- **FR-MKT-4:** Restrict contract reads and state transitions to the student,
  enterprise, and authorized administrators.
- **FR-MKT-5:** Validate contract state transitions, editable fields, and
  payment confirmations on the server.
- **Acceptance:** A user cannot read, modify, or complete another party's
  contract by changing an identifier or request body.

### 7.8 Administration and analytics

- **FR-ADMIN-1:** Provide administration tools for users, events, project
  review, invitations, content, reports, and settings according to role.
- **FR-ADMIN-2:** Support faculty and college scope boundaries in user and
  project analytics.
- **FR-ADMIN-3:** Provide event participation and project summary measures based
  on persisted data.
- **FR-ADMIN-4:** Record and surface operational failures; never silently
  substitute demo data in production.
- **Acceptance:** Every administrative operation verifies the caller's role and
  applicable organizational scope on the server.

### 7.9 Localization and accessibility

- **FR-I18N-1:** Support Arabic, French, and English navigation and content.
- **FR-I18N-2:** Support right-to-left presentation for Arabic.
- **FR-I18N-3:** Provide responsive layouts, keyboard-accessible controls,
  visible focus, labels, and meaningful error messages.
- **FR-I18N-4:** Make the QR scanner usable on mobile devices with camera
  permission and failure states.

## 8. Data and integration requirements

- Neon PostgreSQL is the durable source of truth for application users,
  application documents, and the startup catalogue.
- Keep catalogue data in the existing `startups` schema. Do not mix catalogue
  rows with app-user/project-submission documents.
- Use server-only database connections and parameterized SQL.
- Keep connection strings, `AUTH_SECRET`, and AI provider keys in deployment
  secrets; never expose them as `NEXT_PUBLIC_*`.
- Production and preview deployments must each have deliberate environment
  configuration. Database schema changes must be applied through reviewed
  migrations.
- Backups, restore procedures, retention, and dataset refresh cadence must be
  documented before production launch.

## 9. Non-functional requirements

- **Reliability:** Database, authentication, and AI-provider failures must be
  visible and logged without leaking credentials or personal data.
- **Performance:** Paginate large catalogues at the database layer; avoid
  loading all catalogue rows into the browser.
- **Security:** Apply least privilege, server-side authorization, input
  validation, password hashing, CSRF/origin checks, rate limits, and secret
  management.
- **Privacy:** Collect only required profile and participation information;
  document retention and deletion policies.
- **Accessibility:** Target WCAG 2.1 AA for key public and authenticated flows.
- **Internationalization:** Ensure layouts and validation work in Arabic RTL and
  French/English LTR.
- **SEO:** Provide stable public project and event URLs with appropriate
  metadata, canonical URLs, and indexation controls.
- **Observability:** Track server errors and database/AI request health without
  logging passwords, tokens, or full secret-bearing connection strings.

## 10. Success metrics

Baseline values and targets should be set after production analytics are
available.

- Catalogue total equals the count of public-eligible verified database rows.
- Catalogue search-to-detail click-through rate.
- Event detail-to-registration conversion rate.
- Registration cancellation and event attendance rates.
- Number of project submissions, review turnaround time, and team invitations
  accepted.
- AI response success rate, latency, and user-rated usefulness.
- Authentication success and failure rates, with rate-limit and abuse trends.
- Production availability and rate of database errors or fallback responses.

## 11. Risks and dependencies

- Incorrect Vercel environment configuration can cause database connection
  failures. PostgreSQL query failures now propagate instead of substituting a
  small sample dataset; the sample fallback is limited to local development
  when `DATABASE_URL` is absent.
- The application-user schema and document-store schema are migrations separate
  from the existing startup catalogue schema; each must be applied before
  dependent flows are considered operational.
- The AI assistant depends on a valid server-side Groq key, network access, and
  model availability.
- Existing authorization rules need continued review as roles and workflows
  change.
- A production-ready verification, approval, data-retention, and support
  process is required for user-submitted content.

## 12. Release acceptance checklist

- [ ] Production and Preview use the intended Neon database and required
  migrations are applied.
- [ ] The public directory reports the database-derived eligible count and
  paginates correctly.
- [x] Database outages are visible and do not masquerade as the sample dataset.
- [ ] Registration, login, account status, and password change work end to end.
- [ ] Event creation, registration, cancellation, capacity display, and QR
  attendance work end to end.
- [ ] Project submission, review, team membership, and invitation workflows
  enforce role and ownership rules.
- [ ] Marketplace and contract workflows enforce party access and valid state
  transitions.
- [ ] AI chat streams responses when configured and fails clearly when not.
- [ ] Arabic RTL, French, English, mobile layouts, and key accessibility flows
  are checked.
- [ ] Secrets are configured in deployment settings and are absent from source,
  client bundles, and logs.
- [ ] Backup and recovery procedures are tested.

## 13. Open product decisions

1. Which staff roles, beyond administrators, may create and manage events?
2. Who may approve new accounts, and is approval required for every
   self-service role?
3. What are the retention and deletion rules for account, registration,
   attendance, chat, and contract data?
4. What is the verification cadence and source-of-truth process for catalogue
   projects?
5. Should project-specific AI conversations be retained, and if so, for how
   long?
6. What notification channels are required for registrations, approvals,
   invitations, and contract changes?
7. What service-level targets and analytics consent requirements apply to
   production?
