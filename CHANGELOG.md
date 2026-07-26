# Changelog

## [0.4.0] - 2026-07-26

### Cosmetic rebuild

- **Rebuilt the design tokens from the ground up.** Surfaces are now true neutral (`#FAFAFA`/`#FFFFFF` light, `#0B0E11`/`#14181D` dark) instead of blue-tinted, so the sky accent reads as intent rather than staining every panel. Added `--line-strong` and `--accent-soft`; retired the blue-cast greys.
- **New primary action colour.** The CTA is a true light sky fill (`#38BDF8`) with dark navy text (`#062C42`) in both themes — 6.8:1, comfortably AA. The previous `#0B78B5`-with-white treatment is gone. Documented why the contrast is bought with the label rather than by darkening the brand.
- **Split accent into fill vs. text roles.** `--accent` is now fill-only (2.1:1 on white — too faint for text or focus indicators); accent text, icons, and all 17 focus rings moved to `--accent-strong`.
- **Removed the ambient parallax background system** (`GlobalParallaxBackground`, orb/grid layers, drift keyframes) and the staggered `reveal-up` entrance animations. Replaced per-component motion handling with a single global `prefers-reduced-motion` reset.
- **Dropped the display serif.** Fraunces is removed; Manrope is now the only typeface, with hierarchy from weight and size across all 12 former `font-serif` call sites. Added a `.tabular-figures` utility for money columns.
- **Rebuilt the header** as a flat, full-bleed sticky bar with a bottom hairline and inline text nav, replacing the floating rounded card with its italic serif motto and pill-shaped buttons.
- **Rebuilt the `Button` component** with an intent-based variant system (`primary`/`secondary`/`ghost`/`danger`) and `sm`/`md`/`lg` sizes, removing the hand-rolled `primaryAction`/`actionButton` class strings that callers were passing around.
- **Rewrote the marketing landing copy.** Cut the category-speak ("financial collaboration platform", "secure operating layer", "audit-ready operations") for plain descriptions of what the product does.
- **Collapsed the sign-in page** from a two-column marketing-card-plus-form layout to a single centred column.
- **Redesigned the brand mark.** Replaced the glossy gradient PNG — whose navy half disappeared on dark backgrounds — with a flat single-path SVG (`LogoMark`) using an `evenodd` bolt cutout and `currentColor`. Regenerated the full favicon/app-icon raster set from two SVG sources.
- Normalised the radius scale (6px controls / 8px cards / 12px modals), swapped pill tabs for underline tabs, and replaced border+shadow doubling with single hairline borders.
- Fixed a responsive bug where the header's "Sign In" and "New Entity" buttons leaked onto mobile alongside the hamburger: `hidden md:inline-flex` on a `Button` loses to its own base `inline-flex` because both are unvariated display utilities decided by Tailwind's source order, not class order.
- Updated `UxStyle.md` to match: new palette, accent-contrast rule, single-typeface scale, shape/elevation scale, motion ban on decorative backgrounds, brand-mark sourcing, and a copy-voice section.

## [0.3.1] - 2026-07-06

- Established the redesign foundation: semantic status design tokens (`positive`/`warning`/`critical` with soft tints in both themes), shared `StatCard`, `VarianceBar`, `EmptyState`, and `StatusPill` primitives, and a cached `formatCents`/`formatSignedCents` currency helper replacing per-component formatters.
- Entity creation now auto-provisions an active monthly working budget (audited), so income and expense planning is available immediately with no separate budget-creation step.
- Completed the invitation lifecycle: invitees can now decline pending invitations (new audited `invitations.decline` mutation and `declined` status) alongside accept; owner revoke is unchanged.
- Redesigned the home dashboard: a high-visibility pending-invitations banner (entity name, type, inviter, role pill, accept + confirm-to-decline), workspace entity cards with Report/Budget quick links, a first-run EmptyState, and a visually secondary recent-activity card; `listUserInvitations` is enriched with entity name/type and inviter email.
- Rebuilt the members page: dense members table with role pills and joined dates, owner-only invite panel, invitation history with status pills and confirm-to-revoke, and an invite-someone EmptyState; polished the primary header, mobile drawer, and avatar menu.
- Fixed the account form modal clearing the typed account name when an institution was created mid-flow, and fixed `CurrencyInputField` retaining its value after a successful form action reset.
- Converted the transaction entry form's category syncing from effects to derived state and moved its error styling to semantic tokens.
- Rebuilt the budget page as the "Plan" experience: entity-level income sources and an expected expense sheet as dense planning tables with monthly-normalized columns, total rows, inline under-table entry rows, and a StatCard summary (expected income / expenses / remaining with surplus-or-shortfall tone). Legacy entities without an active budget get a one-click "Start planning" EmptyState instead of a budget-creation form.
- Rebuilt the monthly report as the "Close the month" experience: prev/next month navigation with a Today affordance, actual income/spending/remaining StatCards with favorable/unfavorable variance StatusPills, a Plan-vs-actual card using `VarianceBar`, a recommended-movement card, and restyled manual actuals sections (account balances, one-off expenses, unplanned income, credit-card reconciliation) in the dense planning-table style with EmptyStates and mobile stacked fallbacks.
- Decomposed the 560-line `entity-budget-live.tsx` into focused ≤200-LOC modules: a shared Convex workspace hook, plan/actuals/catalog action hooks, extracted optimistic-update helpers, `BudgetPlanView` and `MonthlyReportView` compositions, and shared planning-table primitives; added `shiftMonthKey` plus pure variance-tone helpers with unit tests and expanded integration coverage.

- Redesigned the entity flows as part of the core UX redesign: entity creation now uses a visual household/business type picker, shared profile fields with the update form, pending submit states, and an invite-collaborators hint.
- Rebuilt the entity overview into a dashboard with budget-summary StatCards (expected income/expenses/remaining), Monthly Report and Budget CTAs, compact recent transactions/documents lists, and EmptyState CTAs when data is missing.
- Polished the entity shell header (prominent name, type/role StatusPills, muted address/currency metadata) and kept entity context visible in the mobile section menu.
- Turned the manage page into an operations hub with icon + description section shortcut cards while preserving the document upload area and recent uploads.
- Replaced the accounts card list with a dense table (institution, plain-language purpose pills with a help tooltip, currency, row action menu), added an accounts EmptyState CTA, and split oversized entity components into focused ≤200-LOC modules.
- Fixed the account form modal tests by removing a key-adjacent JSX spread that forced the classic JSX runtime under bun, and moved the nested institution modal into its own component.
- Fixed a lint error in the address autocomplete field by moving suggestion clearing out of the effect body into the change handler.

- Added an AI `Statements` section: upload a credit card or bank statement (PDF, CSV, image, or text) and have an OpenRouter model extract and categorize every transaction.
- Added per-category overspending insights that compare statement spend against the entity's planned monthly recurring expenses, plus an AI summary, top merchants, and a full transaction list.
- Added optional one-click import of classified statement transactions into the ledger (idempotent per statement) so monthly report actuals reflect real spend.
- Added `statementImports` and `statementTransactions` Convex tables with entity-scoped, audited create/remove/import-to-ledger mutations and authorized queries.
- Added the `/entity/[id]/statements` route, entity navigation entry, and a server API route (`/api/entity/[id]/statements/analyze`) that mints a Convex actor token and calls OpenRouter with JSON-schema structured outputs; AI features degrade gracefully when `OPENROUTER_API_KEY` is unset.
- Used OpenRouter (OpenAI-compatible, no extra SDK dependency); model slug configurable via `OPENROUTER_MODEL` (defaults to `anthropic/claude-sonnet-4.5`). Added unit coverage for the overspending insight aggregation.

## [0.2.67] - 2026-03-09

- Refocused account and monthly report workflows around manual budgeting, typed account purposes, and recommended funds movement.
- Removed user-facing bank-automation/payment product scope from docs, PRDs, marketing, account forms, account types, and validation.
- Added a dedicated entity `Accounts` tab and route for creating, editing, and removing purpose-tagged entity accounts.
- Added guarded Convex account update/remove mutations with audit events and prevention for deleting accounts still referenced by budget records.
- Added an internal legacy cleanup mutation to preserve old account and transaction records as manual-only data before deploying the narrowed schema.

## [0.2.66] - 2026-03-09

- Added a shared `CurrencyInputField` that auto-formats typed money values with `$` prefixes, comma grouping, and two-decimal normalization on blur.
- Switched transaction, budget, one-off monthly entry, balance, and reconciliation amount inputs to the shared currency formatter.
- Hardened budget and transaction submit handlers to parse formatted currency strings and added unit/integration coverage for the new formatter.

## [0.2.65] - 2026-03-05

- Fixed `bun run convex:dev` by auto-seeding the Convex deployment `NEXTAUTH_URL` env var from local shell/.env context (with localhost fallback) before starting the dev watcher.

## [0.2.64] - 2026-03-05

- Added month-level budget reports with plan-vs-actual totals (expected income/expenses/remaining vs posted transaction actuals) directly in the budget workspace.
- Added month-scoped unplanned one-off income support with account attribution, including create/remove flows and report inclusion in actual monthly income.
- Added month-scoped credit card reconciliation support with per-account statement/ledger balance entries, reconciliation gap metrics, and remove flows.
- Added month-scoped one-off expense capture by account and monthly account balance capture (with upsert/remove flows) so financial-meeting reports can include real account state.
- Added a dedicated first-class entity monthly report route (`/entity/[id]/report`) and entity navigation entry for cadence-based finance meetings.
- Added new Convex schema tables + budget query/mutation coverage for monthly reports, unplanned income, and credit card reconciliations with audit events.
- Added unit/integration coverage for new monthly helpers and the monthly report UI.

## [0.2.63] - 2026-03-05

- Added a shared custom `CheckboxField` UI primitive with consistent themed styling, focus states, and native form semantics.
- Replaced all feature-level raw checkbox inputs with `CheckboxField` across storage admin and recurring expense create/edit flows.
- Added unit and integration coverage for the new checkbox component.

## [0.2.62] - 2026-03-04

- Updated modal submit behavior so successful budget edit saves close the modal immediately (planned income and recurring expense edit dialogs).
- Updated shared confirmation modal form-submit path to auto-close after successful confirmation actions.

## [0.2.61] - 2026-03-04

- Added recurring planned expense `Auto Pay` support end-to-end so each expense can be marked as automatically pulled or manual.
- Persisted `autoPay` in Convex recurring-expense create/update flows, included it in recurring-expense query mapping, and added audit metadata for `autoPay` changes.
- Updated recurring planned expense create/edit UI (mobile and desktop) to include an `Auto Pay` checkbox and surfaced the saved state in list rows.
- Added unit/integration coverage for checkbox parsing and recurring expense rendering with `Auto Pay` state.

## [0.2.60] - 2026-03-04

- Completed the app-wide migration away from route-level server actions to live Convex client patterns: dashboard invite acceptance, entity overview, audits index/detail, and super-admin storage configuration now run through reactive queries plus client-side submission/mutation flows.
- Added API route handlers for non-Convex side effects that still require server execution (`/api/admin/storage/configure` and entity document upload route) so interactive forms remain instant without redirect roundtrips.
- Removed legacy `src/app/**/actions.ts` files and added architecture guardrails to prevent regressions:
  - ESLint restriction that forbids `"use server"` directives in `src`.
  - Automated test coverage that fails if route action modules or server-action directives reappear in non-API app routes.

## [0.2.59] - 2026-03-04

- Added a client-side Auth.js-to-Convex bridge: global `ConvexAuthProvider`, a new token endpoint (`/api/auth/convex/token`), and a shared `useAuthUser` hook for canonical `userId` binding in client queries/mutations.
- Migrated entity transactions from server-action redirects to reactive Convex client queries + client mutations with optimistic updates, so saves render immediately in-place.
- Migrated the entity budget workspace to reactive Convex client queries and client mutations with optimistic updates for budget/income/recurring-expense operations, removing post-save redirect latency in that workflow.
- Kept success confirmation UX by updating the existing query-driven toast signal client-side (no full page reload required).
- Added unit/integration coverage for the new Convex token endpoint identity derivation and HTTP behavior.

## [0.2.58] - 2026-03-03

- Added a shared query-driven toast system (`ToastCenter`) inside `AppShell` to provide consistent post-submit success feedback across routes.
- Introduced typed navigation helpers for toast redirects (`src/lib/navigation/toast.ts`) and standardized toast key/message handling.
- Updated server-action success redirects across entity creation/update, budget CRUD flows, transaction creation, member invite flows, document upload, dashboard invite acceptance, and super-admin storage validation to include toast metadata.
- Changed entity creation success navigation to land on the new entity overview (`/entity/[id]`) instead of manage tools, with a creation success toast.

## [0.2.57] - 2026-03-03

- Hardened Convex authorization by introducing shared wrapper-based guards (`authenticated*` and `superAdmin*`) and applying them across public queries/mutations.
- Added Convex custom JWT auth provider config (`convex/auth.config.ts`) with RS256 validation against a new JWKS endpoint at `/api/auth/convex/jwks`.
- Added server-side Convex actor token minting (`src/lib/auth/convex-token.ts`) and switched all server data access modules to authenticated Convex clients.
- Removed insecure Auth.js secret fallback behavior and now fail closed when neither `NEXTAUTH_SECRET` nor `AUTH_SECRET` is configured.
- Restricted developer credentials provider to non-production and removed default passphrase fallback.
- Hardened user upsert/audit/storage flows to rely on authenticated identity and server-authorized `userId` binding.
- Added unit/integration coverage for Convex JWT minting and JWKS route responses.

## [0.2.56] - 2026-02-26

- Added the same mobile responsive pattern to planned income sources as recurring expenses: stacked mobile list rows and stacked mobile creation form.
- Kept desktop compact table + inline add-row behavior while ensuring planned income and recurring expense components stay visually in sync across breakpoints.

## [0.2.55] - 2026-02-26

- Added responsive recurring planned expense layouts: stacked mobile rendering for existing rows and stacked mobile creation form to prevent right-side overflow on small screens.
- Kept compact table + inline-row entry pattern on `md+` while ensuring no required recurring-expense interactions depend on horizontal scrolling.

## [0.2.54] - 2026-02-26

- Upgraded shared `SelectField` to support keyboard type-to-jump matching against option labels.
- Moved select dropdown menus to a `document.body` portal with fixed positioning so menus overlay above all layout containers.
- Added viewport-aware select menu positioning data (top/left/width/max-height) with automatic open-up/open-down behavior and scroll/resize re-measurement.

## [0.2.53] - 2026-02-26

- Added server-action compatibility fallback for budget line-item updates when Convex `budgets/incomeMutations:*` functions are unavailable in the current deployment.
- Recurring expense and income source edits now degrade safely by replacing the original line item (add replacement then remove original) instead of crashing with missing-function runtime errors.

## [0.2.52] - 2026-02-26

- Added explicit square-corner support on shared `InputField`/`SelectField` so inline table-entry controls render without border radius in both focused and unfocused states.
- Applied the square-corner under-table input standard across planned-income and recurring-expense inline entry rows.

## [0.2.51] - 2026-02-26

- Updated inline planned-entry row focus treatment to remove rounded focus states and use bottom-border-only emphasis (no full border/ring highlight).
- Added this focus-style requirement to `UxStyle.md` for future under-table input rows.

## [0.2.50] - 2026-02-26

- Updated planned-income and recurring-expense inline table entry rows to use ghost-style inputs/selects (no per-field borders/background blocks) with tighter cell spacing.
- Added UX standard requiring borderless/tight under-table input row styling for planned line-item creation.

## [0.2.49] - 2026-02-26

- Switched planned-income creation from modal CTA flow to an inline input row under the income table.
- Switched recurring planned-expense creation to an inline input row under the recurring table, with a secondary full-width notes row.
- Updated `UxStyle.md` and budget PRD to standardize inline under-table input rows for planned line-item creation.

## [0.2.48] - 2026-02-26

- Added dedicated `Category` and `Account` columns to the recurring planned expenses table for clearer scanning.
- Updated `UxStyle.md` planning table standard to require separate category/account columns for recurring planned expenses.

## [0.2.47] - 2026-02-26

- Refactored recurring planned expenses from spaced card rows into a compact table layout aligned with planned income source presentation.
- Standardized planned line-item presentation guidance in `UxStyle.md` so planned income and recurring expenses both default to dense table patterns going forward.

## [0.2.46] - 2026-02-26

- Added full edit support for recurring planned expenses from the row action menu, including name, amount, cadence, category, paid-from account, and notes.
- Wired recurring-expense update mutations through the budget actions/data layer and audit events so edits persist with entity ownership validation.
- Added/updated recurring-expense list integration coverage for the new edit-capable list configuration.

## [0.2.45] - 2026-02-26

- Added shared select CTA styling for add-new options: divider line above the first add option plus icon + text treatment in dropdown menus.
- Documented the select add-CTA pattern in `UxStyle.md` as a project-wide rule.

## [0.2.44] - 2026-02-26

- Removed standalone `Add Category` and `Add Account` buttons from the recurring planned expenses tile.
- Kept add-new actions accessible only through the corresponding select dropdown options for category/account.

## [0.2.43] - 2026-02-26

- Changed institution creation in the add-account workflow to open a dedicated modal triggered from the Institution select add option.
- Removed the separate below-select `Add Institution` button to keep add-new behavior inside the select path.

## [0.2.42] - 2026-02-26

- Kept `Add Category`, `Add Account`, and `Add Institution` options available in select menus even when existing options are present.
- Extended expense-form helper and integration coverage to lock this non-empty list behavior.

## [0.2.41] - 2026-02-26

- Updated the shared modal container to center dialogs on all breakpoints (including mobile) instead of bottom-docking on small screens.

## [0.2.40] - 2026-02-26

- Removed page-refresh behavior from inline expense category, institution, and account creation flows in budget/transaction forms.
- Updated modal submit flows to perform in-place server action calls and update select options locally so in-progress form entries are preserved.
- Kept recurring expense inline-create state logic co-located in the planner component for cohesion across category/account/institution modal interactions.

## [0.2.39] - 2026-02-26

- Fixed inline expense-category creation in budget/transactions flows to gracefully handle duplicate names without surfacing uncaught runtime errors.
- Added shared duplicate-category error classification helper with unit and integration coverage for safe duplicate handling.

## [0.2.38] - 2026-02-20

- Replaced the transactions form free-text category input with required managed expense category selection.
- Added inline add-category flow to the transactions form so users can create categories without leaving the page.
- Enforced server-side category selection validation for transaction creation using entity-scoped expense categories.

## [0.2.37] - 2026-02-20

- Added entity-scoped expense category management in Convex and required recurring-expense creation to select a category from that collection.
- Replaced free-text recurring expense category input with a required category select plus an inline add-category flow.
- Added a dedicated account modal component and shared expense-form selection helpers/constants to keep account/category/institution selection behavior consistent.
- Expanded audit/detail metadata mapping to resolve `expense_category.*` and `expenseCategoryId` references.

## [0.2.36] - 2026-02-20

- Added an entity-scoped institutions collection in Convex and wired budget account creation to require selecting an institution from that collection.
- Replaced free-text institution entry in recurring-expense account creation with a select-only institution field.
- Added inline institution creation flow in the account modal, including empty-state CTA support when no institutions exist.
- Added Convex audit table mapping for `institution.*` events and refreshed generated Convex API typings.

## [0.2.35] - 2026-02-20

- Added desktop overflow detection for entity section tabs so they gracefully collapse to the existing section menu trigger instead of running off-screen.
- Extended shared `TabNav` with optional nav refs to support layout measurement without duplicating tab markup.
- Added unit coverage for entity tab-collapse threshold behavior.

## [0.2.34] - 2026-02-20

- Fixed Google sign-in button contrast in dark mode by making its styling explicit and independent of theme-driven secondary button text colors.
- Added sign-in integration coverage to assert the Google CTA keeps its dedicated dark text styling.

## [0.2.33] - 2026-02-20

- Added shared `TabNav` component to standardize tab rendering for both horizontal tab bars and stacked tab lists.
- Migrated primary header tabs and entity section tabs to `TabNav`, removing the previous button-inside-tab-bar styling.
- Updated `UxStyle.md` with explicit `TabNav` usage rules and clarified that tabs are exempt from the shared `Button` requirement.

## [0.2.32] - 2026-02-20

- Added `unstyled` support to the shared `Button` so structural controls (full-screen dismiss backdrops) can avoid size/padding styles.
- Fixed mobile menu/modal dismiss overlays to use true full-viewport backdrops across the app (`fixed` + `inset-0`), resolving small click-target overlay issues.
- Updated primary header navigation responsiveness to defer desktop tab rendering until wider breakpoints and rely on drawer navigation before that to prevent cramped tabs.
- Updated `UxStyle.md` with explicit overlay and responsive-header rules to enforce this behavior consistently.

## [0.2.31] - 2026-02-20

- Upgraded shared `Button` with polymorphic `asChild` support so links and buttons share one styling/interaction surface.
- Migrated app-wide button-like links and CTAs (header, mobile drawer, entity overview/manage sections, audits detail, marketing CTAs) to the shared `Button` component.
- Updated modal close controls to use the shared `Button` component.
- Added a `UxStyle.md` rule requiring shared `Button` usage for button-like actions/links and defining limited primitive exceptions.

## [0.2.30] - 2026-02-20

- Introduced dedicated primary-action button color tokens (`action-primary`, `action-primary-hover`, `action-primary-foreground`) to replace the low-contrast light-blue + white CTA treatment.
- Updated shared `Button` primary styles plus header/mobile/marketing primary CTAs to use the new darker action palette.
- Updated `UxStyle.md` with an explicit rule banning light-blue filled primary buttons with white text and documenting the approved button colors.

## [0.2.29] - 2026-02-20

- Redesigned entity section navigation with non-wrapping desktop tab chips and a cleaner mobile section trigger + drawer.
- Fixed entity nav active-route matching so `Overview` is only active on the exact overview route, while section tabs support nested paths.
- Added entity navigation integration coverage to assert exactly one active tab and prevent active-state regressions.

## [0.2.28] - 2026-02-19

- Renamed project naming references from `Ours Ledger`/`ours-ledger` to `Our Ledger`/`our-ledger` across app copy, docs, config, tests, and package metadata.
- Renamed branded image asset filenames from `ours-ledger-*` to `our-ledger-*` and updated all in-app references.
- Renamed GitHub repository from `grezxune/ours-ledger` to `grezxune/our-ledger` and updated local `origin` remote.
- Renamed Vercel project to `our-ledger`, updated linked Git repository, and synced local `.vercel/project.json`.

## [0.2.27] - 2026-02-19

- Moved mobile header navigation into a dedicated portal-rendered drawer component (`MobileNavDrawer`) mounted to `document.body`.
- Enforced full viewport drawer height (`100dvh`) with internal vertical scrolling so long mobile navigation states remain reachable.
- Kept overlay close, explicit close action, and Escape-key dismissal behavior with body scroll lock while the drawer is open.

## [0.2.26] - 2026-02-19

- Rebuilt the global app header into a polished navigation system with a desktop nav rail, stronger visual hierarchy, and clearer action prioritization.
- Added a mobile right-side slide-over navigation experience with backdrop close, explicit close control, and Escape-key support.
- Split header concerns into a new shared `PrimaryHeader` component and simplified `AppShell` to compose that reusable header.

## [0.2.25] - 2026-02-19

- Added shared Auth.js secret resolution that gracefully falls back when `NEXTAUTH_SECRET`/`AUTH_SECRET` are missing.
- Wired NextAuth config to the new resolver so environments without explicit auth secret no longer crash with `NO_SECRET`.
- Added unit tests covering secret precedence and deterministic fallback behavior.

## [0.2.24] - 2026-02-19

- Replaced project no-words logo assets with the updated `~/Documents/our-ledger-logo-no-words.png` source after background removal and tight trimming.
- Rebuilt favicon sources/derivatives from the updated no-words mark and regenerated `src/app/favicon.ico`.
- Updated header branding to use the no-words logo mark with the app title rendered as text to the right of the mark.

## [0.2.23] - 2026-02-19

- Replaced the Documents source logo with the new `~/Downloads/our-ledger-logo.png` asset.
- Overwrote project logo originals/runtime copy with a cleaned version of the new logo (background removed and tightly trimmed to content).
- Regenerated the web-sized header logo from the cleaned original and updated header intrinsic image dimensions to match.

## [0.2.22] - 2026-02-19

- Removed checker/white matte backgrounds from all provided logo assets (both originals and runtime copies) and converted them to true alpha transparency.
- Trimmed all provided logo assets to tight content bounds to eliminate excess canvas/padding around marks and lockups.
- Regenerated favicon/icon derivatives (`16x16`, `32x32`, `apple-touch`, Android, and `src/app/favicon.ico`) from the cleaned transparent source.
- Updated header logo image intrinsic dimensions to match trimmed assets and reduced motto text size for a cleaner lockup.

## [0.2.21] - 2026-02-19

- Imported new brand assets into `public/branding` with both full-size originals and optimized runtime copies.
- Replaced text-based header title with the new logo image and added a mark-only logo variant for smaller screens.
- Reduced the visual size of the "What's mine is ours." line in the header.
- Configured app metadata icons to use the new favicon and apple-touch assets.

## [0.2.20] - 2026-02-19

- Added clickable audit event rows with drill-down links from both the dashboard and a new dedicated `/audits` index route.
- Added audit detail route `/audits/[id]` showing action metadata, resolved target record, and related entity/account/budget/transaction context.
- Added server-side audit visibility filtering and detail resolution in Convex (`listRecent` now user-scoped, plus new `getById` query).
- Enriched audit metadata capture across entity, account, transaction, budget, invitation, document, and storage mutations for higher-fidelity event context.
- Added unit/integration test coverage for audit presentation helpers and audit event list rendering.
- Added PRD `prds/audit-event-drilldown.md` and updated the PRD index.

## [0.2.19] - 2026-02-19

- Lightened the full blue theme palette (background, surfaces, text, lines, and accent strength) to reduce perceived darkness across light and dark modes.
- Added a shared root-level `GlobalParallaxBackground` component so the same animated/parallax backdrop appears on every page, including marketing routes.
- Replaced static body gradient painting with layered animated background primitives that respond to scroll depth and honor reduced-motion preferences.

## [0.2.18] - 2026-02-19

- Removed the visible `Actions` header label from the planned-income table and constrained the action column width for the 3-dot menu.

## [0.2.17] - 2026-02-19

- Replaced remaining green-tinted global theme neutrals with sky-blue variants (`background`, `foreground`, `surface-muted`, and `line`) in light and dark modes.
- Updated the super-admin storage success banner from `emerald` utility classes to `sky` classes to remove the last explicit green success styling.
- Synced `UxStyle.md` surface/text color tokens with the new blue-forward palette.

## [0.2.16] - 2026-02-19

- Generalized shared `ActionMenu` to a modular input model (`id`, `label`, optional `icon`, `tone`, `disabled`, `closeOnSelect`) plus configurable trigger/menu labels and alignment.
- Updated planned-income usage to the new modular menu API so the component can be reused for non-income contexts.

## [0.2.15] - 2026-02-19

- Updated the global primary/accent theme from green to sky blue by replacing shared accent tokens in `src/app/globals.css` for light and dark modes.
- Updated `UxStyle.md` color direction values to match the new sky-blue primary palette.

## [0.2.14] - 2026-02-19

- Replaced planned-income inline action buttons with a compact 3-dot action menu containing labeled `Edit` and `Delete` items.
- Added a shared `ActionMenu` component for consistent row-level contextual actions.
- Added a shared `ConfirmationModal` component (built on shared `Modal`) and routed income-source deletion through explicit confirmation.
- Moved planned-income add/edit form entry from in-page expansion to a shared modal flow opened by CTA/menu actions.
- Routed recurring planned-expense deletion through the same shared confirmation modal pattern for consistency on the budget page.
- Updated local `AGENTS.md` and `UxStyle.md` to require action menus for row actions and confirmation modals for destructive actions.

## [0.2.13] - 2026-02-19

- Moved planned income sources into the primary budget card and redesigned the section into a compact, lower-intensity table layout.
- Added per-income `Edit` actions and an on-demand shared add/edit form so income setup is hidden until needed.
- Added an under-table `Add income source` CTA that opens the form instead of showing full controls by default.
- Added backend update support for budget income sources (`updateIncomeSource`) with server action and data-layer wiring.
- Added unit and integration tests for the new planned-income source component behavior.
- Standardized planned-income row actions so `Edit` and `Delete` both use the same icon-only action styling.
- Added explicit guidance in `AGENTS.md` and `UxStyle.md` requiring consistent control structure across row-level action groups.

## [0.2.12] - 2026-02-19

- Rebuilt shared `Tooltip` as a viewport-aware floating surface that clamps to screen edges and auto-flips vertical placement.
- Added shared dropdown positioning hook and upgraded `SelectField` to open upward/downward based on available space.
- Ensured select menus stay in-viewport with constrained height and internal scrolling, avoiding page-scroll side effects when opened.
- Updated shared modal container to support internal scrolling (`max-height` + `overflow-y-auto`) for oversized content.
- Added explicit floating-surface boundary rules to `UxStyle.md` to keep tooltips/selects/modals consistent going forward.

## [0.2.11] - 2026-02-19

- Standardized standalone icon actions to render without filled backgrounds or borders, using semantic icon color only.
- Updated shared `Button` icon-only behavior to enforce transparent icon actions with accessible sizing and focus treatment.
- Aligned modal/entity mobile-nav close icon controls to the same transparent icon-action pattern.
- Added permanent icon-action guidance to `UxStyle.md` for consistency across future UI work.

## [0.2.10] - 2026-02-19

- Added `lucide-react` and introduced icon-first action affordances across app shell, entity navigation, and core form workflows.
- Replaced budget `Remove` text buttons with accessible trash-can icon actions, including contextual tooltips and explicit ARIA labels.
- Added shared `Tooltip` UI primitive and upgraded shared `Button` to support icons, icon-only mode, and reusable tooltip integration.
- Improved ARIA coverage for high-traffic controls (menus, dialog close controls, select interactions, address suggestions, and action links/buttons).

## [0.2.9] - 2026-02-19

- Added entity account support for budget paid-from attribution.
- Updated recurring planned expenses to require a selected paid-from account and persist `accountId` on budget expense records.
- Added an in-page modal account creation flow on the budget screen, including CTA-only select behavior when no accounts exist.
- Added recurring expense planner integration coverage for the no-account CTA state.

## [0.2.8] - 2026-02-19

- Added entity budget planning backend and UI section with expected remaining money summaries and period support (`weekly`, `monthly` default, `yearly`).
- Added dedicated entity sections/routes for `Budget`, `Transactions`, and `Members` (invite management) and refocused `Manage` on operational tools.
- Added entity-scoped responsive navigation with a mobile slide-over menu for section switching.
- Added Convex budget domain tables/functions (`entityBudgets`, `budgetIncomeSources`, `budgetRecurringExpenses`) and server-side data wrappers.
- Added budget period normalization utilities and test coverage (`src/lib/budget/math.test.ts`) plus entity nav integration coverage.

## [0.2.7] - 2026-02-19

- Added `prds/entity-budget-builder.md` defining requirements for a dedicated entity budget planning section (multi-source income + recurring planned expenses, separate from transaction automation).
- Updated `prds/README.md` index with the new budget builder PRD.

## [0.2.6] - 2026-02-19

- Replaced shared `SelectField` native `<select>` styling with a custom dropdown trigger and menu styled to match the Google Places suggestion surface.
- Added explicit right-side trigger padding for the chevron icon to prevent text overlap and improve readability.
- Preserved form-post compatibility by keeping an underlying native `<select>` for submissions/events.
- Added unit and integration tests for custom select rendering and default-value behavior.

## [0.2.5] - 2026-02-19

- Migrated entity address autocomplete from legacy `google.maps.places.Autocomplete` to Places API (New) via server-side `/api/google/places/*` proxy routes.
- Added shared Google Places integration helpers for autocomplete and place detail normalization.
- Added unit coverage for Places API (New) address mapping into `EntityAddress`.
- Updated environment variable docs to prefer server-side `GOOGLE_MAPS_API_KEY` with `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` as optional fallback.

## [0.2.4] - 2026-02-19

- Removed timezone from the entity application model and create/update forms.
- Reworked entity addresses into structured fields and integrated Google Places autocomplete for address capture.
- Added shared `SelectField` UI component and migrated entity/manage form dropdowns away from raw `<select>` usage.
- Updated Convex entity schema/functions and app data wrappers to persist structured addresses.
- Added `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` documentation and project guidance enforcing shared select usage.

## [0.2.3] - 2026-02-19

- Migrated app persistence from the in-memory server store to Convex-backed schema, queries, and mutations.
- Added Convex domain modules for users, entities, memberships, invitations, ledger transactions, documents, storage configuration, and audit events.
- Replaced `src/lib/data/*` implementations with server-only Convex HTTP client wrappers and removed the in-memory state module.
- Updated App Router pages and server actions to await asynchronous Convex data operations end-to-end.
- Kept S3 document upload on the Next.js server and persisted uploaded document metadata via Convex mutation.

## [0.2.2] - 2026-02-19

- Added Bun scripts for Convex workflows:
  - `bun run convex:dev` for local Convex development.
  - `bun run convex:deploy` for production Convex deployment (`--prod`).

## [0.2.1] - 2026-02-19

- Redesigned signed-out home route into a full marketing landing page with high-clarity product messaging, feature sections, and security callouts.
- Refined marketing copy to avoid exposing internal implementation details while keeping monthly finance positioning in customer-facing messaging.
- Updated app shell navigation to show only relevant actions by auth state:
  - Signed-out: `Home`, `Sign In`
  - Signed-in: `Dashboard`, `Create Entity`, `Sign Out` (+ `Admin Storage` for `super_admin`)
- Added motion utilities for staged reveal animations with reduced-motion accessibility fallback.
- Expanded integration tests to cover both signed-in and signed-out navigation behavior.
- Redesigned `/signin` into a professional two-panel login experience with polished layout and trust-oriented messaging.
- Implemented industry-standard visual treatment for the Google sign-in button (white surface, border, Google mark, accessible focus states).
- Updated `AGENTS.md` and `UxStyle.md` to explicitly require professional, presentable UI and industry-standard architecture/development/style patterns.
- Replaced direct header sign-out link with a signed-in user avatar menu that opens account actions, including sign out.
- Refined avatar trigger styling to remove outer outline/border and present only the user circle.

## [0.2.0] - 2026-02-19

- Implemented Auth.js (NextAuth.js) authentication with Google + secure dev credentials flow and `super_admin` role derivation.
- Added entity App Router flows: `/entity/create`, `/entity/[id]`, `/entity/[id]/update`, and `/entity/[id]/manage`.
- Implemented owner-managed invitations and role assignment (`owner`/`user`) with acceptance/revocation flow.
- Implemented ledger transaction creation for one-off and recurring manual entries.
- Implemented S3-backed document upload flow with entity-scoped metadata and audit event logging.
- Added `super_admin` storage dashboard (`/admin/storage`) for AWS credential validation and S3/CloudFront setup checks.
- Added server-only data modules, AWS integration modules, route-level security guards, and reusable UI shell/components.
- Added unit and integration tests for role parsing and authenticated app shell behavior.

## [0.1.3] - 2026-02-19

- Strengthened local `AGENTS.md` with Auth.js (NextAuth.js)-only authentication policy.
- Added financial-grade security guardrails to local agent guidance (server-side authorization, credential handling, audit requirements).
- Updated PRD security architecture with explicit auth/session constraints, admin privilege controls, and release security gates.
- Updated README stack and security posture to reflect Auth.js-only auth and financial application security standards.

## [0.1.2] - 2026-02-19

- Added roadmap requirements for entity document uploads (receipts, invoices, contracts) and ledger attachment flows.
- Added roadmap requirements for a `super_admin` AWS setup dashboard to configure S3 bucket and CloudFront distribution settings.
- Documented credential handling constraints for AWS setup workflows (server-side execution, no raw secret persistence).

## [0.1.1] - 2026-02-19

- Updated project documentation to an entity-based model supporting both `household` and `business` workspaces.
- Documented role-based collaboration with invite flows (`owner`, `user`, invite-as-owner support).
- Expanded requirements for one-off and recurring income/expense ledger entries.
- Added manual monthly planning requirements for account-based finance workflows.
- Renamed PRD to `prds/shared-entity-finance-core.md` and updated PRD index references.

## [0.1.0] - 2026-02-19

- Scaffolded Next.js 16 + Tailwind CSS 4 app using Bun.
- Established initial brand shell and homepage for Our Ledger.
- Added project guidance files: `AGENTS.md` and `UxStyle.md`.
- Added PRD roadmap and market research synthesis in `prds/couples-shared-budgeting-core.md`.
- Added baseline unit and integration tests for shared-household messaging.
