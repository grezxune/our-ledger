# Our Ledger UX Style Guide

## Product Feel
- Confident, calm, and practical.
- Built for shared financial stewardship across households and businesses.
- Tone: transparent, grounded, never judgmental.
- Professional and presentable to the world at launch quality.

## Design Principles
- Entity-first context: always show active entity and role context clearly.
- Shared-by-default visibility: collaboration should feel native, not bolted on.
- Decision clarity: surface tradeoffs and consequences directly in plain language.
- Friction where it helps: confirmations for destructive actions, low friction for routine tracking.
- Use industry-standard patterns for architecture, development, and style decisions.

## Color Direction
Neutral-first: roughly 90% neutral surfaces, 8% sky accent, 2% semantic status. Surfaces
are true neutral (never blue-tinted) so the sky accent reads as intent, not decoration.

Light theme:
- Background: `#FAFAFA` · Surface: `#FFFFFF` · Surface muted: `#F3F4F6`
- Line: `#E5E7EB` · Line strong: `#D1D5DB`
- Text: `#111827`

Dark theme:
- Background: `#0B0E11` · Surface: `#14181D` · Surface muted: `#1C2127`
- Line: `#262C33` · Line strong: `#3A424B`
- Text: `#E6E9ED`

Sky accent (both themes):
- Accent fill/tint: `#38BDF8` · Accent soft: `#E0F2FE` light / `#0C2A3D` dark
- Accent strong (accent *text*, icons, focus rings): `#0369A1` light / `#7DD3FC` dark

## Primary Button Rule
- The primary CTA is a light sky fill (`#38BDF8`) with dark navy text (`#062C42`) in
  **both** themes — 6.8:1, comfortably AA. Hover deepens to `#0EA5E9` on light and lifts
  to `#7DD3FC` on dark.
- Never pair a light-blue fill with **white** text (`#38BDF8` on white text is 1.9:1).
  Contrast on a light accent must be bought with a dark label, not by darkening the brand.
- Any future palette change for primary CTAs must preserve WCAG 2.2 AA in both themes.

## Accent Contrast Rule
- `--accent` is a *fill* token. It is too light to serve as text or as a focus indicator on
  light surfaces (2.1:1 on white).
- Accent text, accent icons, and all focus rings must use `--accent-strong`, which clears
  AA for small text in both themes. Focus rings use `ring-accent-strong`, never `ring-accent`.

## Button Component Rule
- All button-like actions and links must use the shared `Button` component (`src/components/ui/button.tsx`).
- Variants map to intent: `primary` (the one main action per view), `secondary` (neutral,
  bordered), `ghost` (quiet/tertiary), `danger` (destructive). Sizes are `sm`/`md`/`lg`.
- Prefer `variant` and `size` props over passing layout-changing utility classes.
- Do not pass responsive **display** utilities (`hidden md:inline-flex`) via `className`:
  `Button` already sets `inline-flex`, both are unvariated display utilities, and Tailwind's
  source order — not class order — decides the winner. Wrap the button in a
  `<div className="hidden md:flex">` instead.
- Use `asChild` on `Button` when the action is navigation (`Link`/anchor) so visual treatment stays centralized.
- Tab navigation is the explicit exception: tabs must use the shared `TabNav` component (`src/components/ui/tab-nav.tsx`), not `Button`.
- Raw `<button>` usage is allowed only for low-level UI primitives where structural behavior is required (for example listbox options, combobox triggers, or menu-item internals).

## Tab Navigation Rule
- All tab bars and stacked tab menus must use the shared `TabNav` component (`src/components/ui/tab-nav.tsx`).
- The `bar` layout is an underline tab set: a shared bottom hairline with a 2px accent rail
  under the active tab. Not pills, and not a capsule-in-a-capsule.
- The `list` layout is a stacked menu using a muted fill for the active item.
- Do not render tabs as nested button surfaces; tab styling must come from `TabNav` item states.
- Active tab state must always be route-aware and exposed via `aria-current="page"`.

## Semantic Status Tokens
- Semantic state colors are design tokens in `globals.css` and must be used instead of raw Tailwind palette utilities:
  - `positive` / `positive-soft`: favorable variances, confirmations, healthy budget state.
  - `warning` / `warning-soft`: approaching limits, attention-needed states.
  - `critical` / `critical-soft`: unfavorable variances, destructive actions, errors.
- Soft variants are background tints; pair them with the strong token for text/icons.
- Never rely on color alone: always pair semantic color with text or iconography.
- Variance semantics: a favorable variance (income above plan, spending below plan) is `positive`; unfavorable is `critical`; on-plan is neutral.

## Shared Data-Display Primitives
- `StatCard` (`src/components/ui/stat-card.tsx`): key figures on dashboards and report summaries.
- `VarianceBar` (`src/components/ui/variance-bar.tsx`): the standard expected-vs-actual comparison for the monthly report; do not build ad hoc comparison visuals.
- `EmptyState` (`src/components/ui/empty-state.tsx`): every empty list, report, or onboarding surface must render an `EmptyState` with a clear next-action CTA. No dead-end screens.
- `StatusPill` (`src/components/ui/status-pill.tsx`): roles, invite statuses, and variance chips.
- All money rendering goes through `formatCents` / `formatSignedCents` (`src/lib/format/currency.ts`); do not instantiate `Intl.NumberFormat` in feature components.

## Typography
- One typeface: **Manrope**. Hierarchy comes from weight and size, never from a second face.
  Do not reintroduce a display serif — `font-serif` has no token behind it and will fall back
  to the browser's Georgia stack.
- Scale: page title `text-2xl` semibold · section heading `text-lg` semibold ·
  panel heading `text-base` semibold · body `text-sm` · meta `text-xs`.
- Headings carry `tracking-tight`; body text stays at normal tracking.
- Form inputs render `text-base` on mobile and `sm:text-sm` on desktop, so iOS never
  auto-zooms on focus while dense desktop tables stay compact.
- Money and figure columns use the `.tabular-figures` utility so digits align.

## Shape & Elevation
- Radius scale: `rounded-md` (6px) for controls — buttons, inputs, menu items;
  `rounded-lg` (8px) for cards and panels; `rounded-xl` (12px) for modals.
  Fully-round (`rounded-full`) is reserved for avatars and status pills.
- Surfaces use a single hairline border **or** a shadow, never both. Cards default to
  `border border-line` with no shadow; only floating layers (menus, toasts, modals) get one.
- Shadows stay subtle: `shadow-sm` for raised controls, `shadow-md` for floating layers.

## Spacing & Layout
- Spacing follows an 8px grid (`gap-2`/`p-4`/`gap-6`/`p-8`).
- Prioritize breathing room around balances and decisions.
- Use cards and sectioning for cognitive chunking.
- Keep entity switcher and role indicators visible at key decision points.
- No horizontal page overflow. Root layout must enforce `overflow-x: hidden`.
- The app frame is a full-bleed sticky header over a `max-w-6xl` content column. The header
  is a flat bar with a bottom hairline — not a floating rounded card.
- For planned financial line items (for example planned income and recurring planned expenses), default to compact tables with dense row spacing instead of card-per-row layouts.

## Motion
- Subtle, meaning-driven transitions only — `transition-colors` on interactive states.
- Use motion to indicate state change (saved, synced, alerted), never decoration.
- No ambient/decorative background systems: no parallax layers, floating orbs, animated
  gradient meshes, or staggered entrance reveals on page content. They read as templated
  and add nothing to a finance tool.
- `globals.css` ships a global `prefers-reduced-motion` reset; honour it rather than
  hand-rolling per-component reduced-motion handling.

## Icon Actions
- Standalone icon actions (icon-only controls) must use transparent backgrounds and no border by default.
- Icon color should carry semantic intent using the same token family as filled actions:
  - Primary icon actions use accent tones.
  - Neutral icon actions use foreground tones.
  - Destructive icon actions use red/destructive tones.
- Preserve accessible hit targets (minimum 36x36), visible focus rings, and clear tooltips/ARIA labels.
- In row-level action groups (tables/lists), peer actions must share the same control structure. If one action is icon-only, all peer actions in that group should also be icon-only (for example, `Edit` + `Delete`).
- Row-level contextual actions should default to a 3-dot action menu with icon + text labels for each menu item.

## Planning Table Standard
- Planned-income and recurring-planned-expense lists must use the same compact table pattern: subtle header divider, dense row spacing (`py-2`), and a right-aligned actions column.
- Planned-income and recurring-planned-expense surfaces must stay in responsive parity (same breakpoint strategy and interaction pattern families).
- The first column should carry the primary row label plus optional muted metadata lines (for example notes) to avoid adding wide extra columns.
- Recurring planned expenses should expose dedicated `Category` and `Account` columns (not combined inline with the expense title) to support fast scanning.
- Dense planned tables must provide a mobile fallback (`< md`) that stacks content/inputs vertically; do not rely on horizontal scrolling for core planning interactions.
- Table data entry for planned income and recurring planned expenses must use an inline input row directly under the table rows (not a detached card form or standalone modal for creation).
- When a table does not include a dedicated Notes column, notes input should appear in a compact secondary row immediately below the main input row using a full-width/colspan layout.
- Inline under-table entry controls should use ghost-style field treatment (no individual rounded borders/background blocks) with tight cell padding so the row reads as one continuous table entry surface.
- Inline under-table entry controls should be square in all states (no border radius when focused or unfocused) and use bottom-border-only focus styling with no full-outline ring.
- Do not use large padded tile/card rows for planned line-item lists unless there is a documented exception in the PRD.

## Confirmation Patterns
- All destructive actions (delete/remove/revoke/archive) must require an explicit confirmation modal before execution.
- Do not use browser-native dialogs; always use shared branded modal components for confirmation flows.
- Confirmation UIs should use shared modal primitives so behavior and visual style stay consistent across the app.

## Floating UI Boundaries
- Tooltips must always stay within the viewport; clamp horizontal position and flip vertically when needed.
- Shared select dropdown menus must render in a portal attached to `document.body` so they are never clipped by parent overflow/stacking contexts.
- Select/dropdown menus must choose open direction (`up` or `down`) based on available viewport space.
- Opening a select/dropdown must never require page scrolling; constrain menu height and use internal list scrolling instead.
- Select/dropdown menus must recompute viewport placement on scroll/resize and clamp position so menus remain fully visible.
- Add-new select actions (for example `Add Category`, `Add Account`, `Add Institution`) must render as CTA-style options inside the shared `SelectField` dropdown with:
  - a divider line above the first add option in the menu
  - icon + text treatment using the shared plus-circle CTA icon style
  - no duplicate standalone add button outside the select for the same action
- Modals must stay fully reachable on all viewport sizes; when content exceeds available height, modal content must scroll internally.
- Dismiss overlays for drawers/modals must always use a full-viewport backdrop (`fixed` + `inset-0`) and must not use sized icon-button styles.

## Accessibility
- WCAG 2.2 AA contrast minimum.
- Keyboard accessible navigation, menus, modals, and critical workflows.
- Avoid color-only status indicators; pair with text or iconography.

## Production Bar
- Every authentication, onboarding, and navigation touchpoint must look polished and enterprise-ready.
- Prefer familiar control patterns (e.g., provider buttons, form labels, error placement) to reduce user friction.
- Visual quality should feel intentional on desktop and mobile, not prototype-like.
- Primary header desktop navigation must only render when there is enough horizontal room for all items (use a high breakpoint with mobile drawer fallback rather than cramped tabs).

## Brand Mark
- The shield mark is `LogoMark` (`src/components/ui/logo-mark.tsx`): one flat `evenodd` path
  with the bolt as a true cutout, tinted from `currentColor`. Use it inline rather than
  referencing a raster logo, so it stays crisp and adapts to the active theme.
- Source assets: `public/branding/our-ledger-mark.svg` (transparent mark, for favicons) and
  `public/branding/our-ledger-app-icon.svg` (sky tile with white shield, for home-screen icons).
  Regenerate the PNG/ICO raster set from these SVGs — never hand-edit the rasters.
- No gradients in the mark. A flat fill keeps it legible at 16px and on any background.

## Copy Voice
- Write plainly about money. Short sentences, concrete nouns, active voice.
- Say what the product does, not what category it belongs to. "See what to move" beats
  "financial collaboration platform".
- Banned register: "operating layer", "audit-ready posture", "financial-grade", "unifies",
  "governance", "seamless", and any noun-stack that could describe a different product.
- Headings are sentence case. Prefer a verb: "Plan the month", not "Monthly Planning Module".
- If a sentence would survive being pasted into an unrelated SaaS landing page, rewrite it.

## Open Brand Questions
- Should household and business entities use visual differentiation (badges/colors) or one neutral system?
- Should the onboarding voice be more operational (finance ops) or coaching-oriented (behavioral budgeting)?
