---
title: UX Redesign — Core Record-Keeping Flows
created: 2026-07-06
owner: Tommy Treb
log:
  - 2026-07-06: Initial requirements documented from full frontend/backend audit; foundation tokens, shared primitives, invite decline, and auto-provisioned working budget shipped.
  - 2026-07-06: Budget builder and monthly report rebuilt — budget page is now the "Plan" experience (entity-level income sources + expected expense sheet, dense planning tables, StatCard summary, one-click start-planning fallback) and the report page is the "Close the month" experience (month navigator, variance StatusPills, VarianceBar plan-vs-actual card, restyled actuals sections); `entity-budget-live.tsx` decomposed into ≤200-LOC hooks/views with expanded test coverage.
---

# UX Redesign — Core Record-Keeping Flows

## Problem
Our Ledger's backend supports all five core capabilities (entity creation, income sources, expected expense sheets, monthly plan-vs-actual reporting, collaboration), but the frontend delivers them with prototype-level UX:
- The monthly report shows numbers without any visual expected-vs-actual comparison or variance highlighting.
- Income and expense planning dead-ends behind a manual "create a budget" step users don't understand.
- Invitations can be accepted but not declined; invites are buried on the home page.
- No semantic status colors exist; red/green are hardcoded Tailwind utilities.
- `entity-budget-live.tsx` (560 LOC) multiplexes budget planning and monthly reporting.

## Business Context
Our Ledger is a manual-entry, shared-visibility record-keeping app for households and businesses. No financial account syncing exists or is planned; Google Sign-In is the only integration. The product must feel world-class on fully manual workflows, which raises the bar on data-entry ergonomics and reporting clarity.

## Goals & KPIs
- A new user can go from sign-in to a populated expected budget (income + expenses) in under 5 minutes with zero dead ends.
- Monthly report communicates plan-vs-actual at a glance (variance chips + bars on every summary figure).
- Invite lifecycle is complete: create, accept, decline, revoke — all with confirmation UX.
- All screens meet the Premium UX Acceptance Standard (states, tokens, responsive, WCAG 2.2 AA).

## Personas / Journeys
- Household partner: creates "Our Home", adds two salaries, builds the recurring bill sheet, closes each month by keying actuals, and reviews variance with their partner.
- Small-business owner: creates a business entity, invites a bookkeeper (`user` role), tracks rent/software/payroll expectations, and reconciles monthly spend.

## Functional Requirements
1. **Entity creation**: type, name, address (Google Places), currency, description. Creation auto-provisions an active monthly "working budget" so planning screens are immediately usable.
2. **Income sources**: add/edit/remove named income lines (job, rent, etc.) with amount + cadence (weekly/monthly/yearly) and notes; presented as entity-level income (the single active budget is an implementation detail hidden from users).
3. **Expected expense sheet**: recurring expense lines with amount, cadence (monthly/yearly emphasized), category, funding account, auto-pay flag, notes; monthly-normalized totals always visible.
4. **Monthly financial report**: month navigation; manual actuals (one-off expenses, unplanned income, account balances, credit-card reconciliation); expected-vs-actual visualization via `VarianceBar` with favorable/unfavorable semantics; summary `StatCard` row.
5. **Collaboration**: owner invites by email with role; invitee sees pending invites prominently on home and can accept or decline; owner can revoke; member list shows roles.

## Non-functional Requirements
- Files ≤ 200 LOC (split `entity-budget-live.tsx`).
- Light/dark theme via tokens; `prefers-reduced-motion` respected.
- Mobile-first; no horizontal page scroll.

## Data & Integrations
- Convex is the only backend. New backend surface this redesign adds:
  - `invitations.decline` mutation + `declined` invite status.
  - Entity creation transactionally inserts the working `entityBudgets` row.
- No external financial integrations. Statement AI insights remain as-is (out of scope).

## Security Architecture & Threat Model
- All new/changed Convex functions keep the `authenticatedMutation` wrapper and canonical `requireAuthenticatedUserId` binding.
- `decline` enforces the invitee's email matches the authenticated user and the invite is pending (same trust boundary as `accept`); owners cannot decline on a user's behalf.
- Auto-provisioned budgets inherit entity membership checks; no new public surface.
- Audit events recorded for decline (`invitation.declined`) and provisioned budgets (`budget.created`).
- Abuse cases considered: invite-status enumeration (mitigated: decline requires email match), cross-entity budget writes (mitigated: existing `requireBudgetMembership`).

## Performance Strategy & Budgets
- No new N+1 paths: monthly snapshot remains a single Convex query; variance visuals are pure client rendering.
- Shared `Intl.NumberFormat` cache (`src/lib/format/currency.ts`) replaces per-component formatter instantiation.
- Budget: entity pages interactive < 2.5s LCP on mid-tier mobile; snapshot query payload unchanged.

## Open Questions
- Should income sources eventually move to an entity-level table with per-budget snapshots? (Deferred; single active budget makes current model equivalent in practice.)
- Invite email delivery (Resend) — out of scope for this redesign; invites are surfaced in-app.

## Risks & Mitigations
- Risk: existing entities have no active budget → planning UI must offer one-click "start budget" fallback (implemented in budget screen).
- Risk: visual redesign regressions → build/lint/tests + screenshot proof before sign-off.
- Rollback: all changes are additive schema-wise (`declined` literal, provisioned budgets); UI can be reverted per-screen via git.

## Success Metrics
- Zero dead-end screens (every empty state has a CTA).
- Monthly report renders variance for income, expenses, and remaining without user computation.
- All component files ≤ 200 LOC; build, lint, and tests green.

## Rollout Plan
1. Foundation: tokens, primitives, currency helper, decline mutation, auto-budget (done 2026-07-06).
2. Screen rebuilds: home/shell, entity flows, budget builder, monthly report, members.
3. Verification: build/lint/tests, visual proof, CHANGELOG update.

## Next Steps
- Execute screen rebuilds (in progress).
- Capture screenshots for sign-off.
