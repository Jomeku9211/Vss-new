# Admin Access — Acceptance Criteria

Feature: Admin access control for dashboard/stock pages

Context
- Why: Restrict app access to authorized admins only
- Success Metrics: 100% of non-admin users are blocked from /app; 0 unauthorized access incidents
- Links: src/lib/authz.ts, src/pages/Login.tsx, src/AppRouter.tsx

Assumptions
- All users sign in with Firebase Auth using username/password. The Username field is the primary identifier; full emails are also accepted if entered.
- Single source of truth is Firestore `users` collection (roles). Optional `usernames` collection provides username→email mapping for auth.
- Super admin is identified by role `superadmin` in `users` collection.
- Login page shows a brand logo from src/images/Logo.svg and uses accessible labels (htmlFor/id) for inputs.

Tabs visibility by role
- superadmin: Orders, Stocks, Users
- admin: Orders, Stocks, Users
- stockmanager: Stocks only
- other roles: no access to /app

- Repository of truth
- Users collection: `users/{uid}` with `{ role: 'superadmin' | 'admin' | 'stockmanager' | 'user', email?: string, username?: string }`.
- Optional username mapping: `usernames/{username}` with `{ email: string }` used to resolve usernames to emails when needed.

User Stories
- As an admin, I can log in and access the dashboard at /app
- As a non-admin, I cannot access /app and see an error after login
- As a super admin (role: superadmin), I can access /app

Data Setup (for UAT/dev)
- Create a Firebase Auth user for the super admin (e.g., email: vivekptr@yourdomain.com, password: Sysedit88)
- Create `users/{uid}` for that user with fields: `{ role: 'superadmin', email: '<same as auth>', username: 'vivekptr' }`
- Either set `VITE_LOGIN_EMAIL_DOMAIN=yourdomain.com` in `.env` OR add `usernames/vivekptr` → `{ email: '<same as auth>' }` so username-only login resolves

Cleanup Utilities
- Keep only superadmin: `npm run cleanup:users` (preserves users/{uid} for superadmin; or set KEEP_USER_UID/KEEP_USERNAME)
- Wipe all users: `npm run cleanup:users:all` (deletes all docs in `users`)
- Requirements: service account credentials and `FIREBASE_PROJECT_ID` set in env

Acceptance Criteria (Given/When/Then)
1. Super admin login via users collection
- Given a user signs in
- When a document exists at `users/{uid}` with `role: 'superadmin'`
- Then the user is treated as isAdmin=true, isSuperAdmin=true and redirected to /app
- And sidebar shows Orders, Stocks, Users

2. Authorized roles via users collection by UID
- Given a user signs in and is not superadmin
- When a document exists at `users/{uid}` with `role` in {'admin', 'stockmanager'} (case-insensitive; also accepts 'stock manager')
- Then the user is treated as isAdmin=true and redirected to /app
	- If role is 'admin': sidebar shows Orders, Stocks, Users
	- If role is 'stockmanager' or 'stock manager': sidebar shows only Stocks; /users and /orders are blocked (redirect to /app)

3. Users collection lookup by email/username (fallback)
- Given a user signs in and there is no `users/{uid}` doc with a role
- When a document exists in `users` where `email` equals the user’s email or `username` equals the user’s username/local-part, with `role` in {'superadmin','admin','stockmanager'}
- Then the user is treated accordingly and redirected to /app if authorized

4. Non-admin handling
- Given a user signs in and is neither superadmin nor admin per the `users` collection
- When authentication succeeds
- Then the user sees an inline error message and remains on the login page; /app remains inaccessible

5. Route protection
- Given an unauthenticated or unauthorized user navigates to /app
- When the route guard runs
- Then the user is redirected to / with no access to app content
 - Given a stockmanager or lower navigates to /users or /orders
 - Then they are redirected to /app (admin-only routes)

6. Username-based login and resolution
- Given the login page displays a Username field and Password field
- When a user enters a username and password
- Then the app resolves the identifier in this order: (1) if an @ is present, treat as email; (2) if VITE_LOGIN_EMAIL_DOMAIN is set, use <username>@<domain>; (3) else look up Firestore document `usernames/{username}` for an email; (4) in mock mode, allow raw username; otherwise, show an inline error to contact admin to set up mapping.

7. Firebase readiness
- Given the app is not yet configured with Firebase env vars
- When the login page loads
- Then the form controls are disabled and a banner communicates initialization (e.g., “Initializing app… please wait”), and attempting to submit surfaces a helpful error

8. E2E (headed, single browser) for super admin
- Given mock auth mode is enabled (VITE_AUTH_TEST_MODE=mock)
- When a Playwright test runs in headed mode with one browser and fills Username "vivekptr" and Password "Sysedit88"
- Then it should successfully log in and be redirected to /app and see a primary page element (e.g., “Stock Management”)

9. E2E (headed) for Users management
- Given superadmin is logged in
- When the test opens Users tab, adds multiple users with different roles (test password 12345678), and then deletes them
- Then the new users appear as cards on Users tab and are removed on delete

Password policy (test/dev only)
- Super Admin (vivekptr): password 'Sysedit88'
- All other test users: password '12345678'

Data setup and cleanup
- Keep only the superadmin in users collection unless intentionally testing other users.
- Use scripts:
	- Seed superadmin: npm run seed:superadmin
	- Cleanup users except superadmin: npm run cleanup:users
	- Requires Firebase Admin credentials (GOOGLE_APPLICATION_CREDENTIALS or serviceAccountKey.json in project root).

Edge Cases
- Email missing on the user object: check `users/{uid}` first, then query by `username`
- Firestore read errors: treat as unauthorized and block access
- Slow network: show a Loading… state until the check completes
- Test mode vs. real mode: In mock mode, treat "vivekptr" as superadmin; in real mode, require role in `users`
 - Other roles: Sales, ProductionIncharge, DispatchManager may exist; they are not authorized for /app unless they also have 'stockmanager' or 'admin' (or 'superadmin').

Validation & Test Notes
- Happy path: valid admin user redirects to /app after login
- Super admin: email local-part equals vivekptr, no Firestore admin doc needed
- Non-admin: login succeeds but access is denied with an error message
- Direct navigation to /app: unauthorized users are redirected to /
 - Playwright: run npm run test:e2e (headed, single Chromium project). Test file: tests/login.spec.ts; config: playwright.config.ts

Definition of Done
- [x] Route guard added for /app
- [x] Login integrates users-collection role check
- [x] Superadmin via users collection (role: superadmin)
- [x] Error state shown for unauthorized users
- [x] Docs updated (this file)
- [x] Username-based login implemented with optional domain mapping and usernames mapping
- [x] Logo visible on login page
- [x] Headed, single-browser Playwright E2E test added and passing for vivekptr
