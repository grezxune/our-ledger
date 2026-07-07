import Link from "next/link";
import type { ComponentType } from "react";
import { ArrowRight, BarChart3, Landmark, ShieldCheck, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const proofPoints = [
  { label: "Entity-first model", value: "Household + business" },
  { label: "Access governance", value: "Granular team permissions" },
  { label: "Financial-grade posture", value: "Audit-ready operations" },
];

interface Feature {
  title: string;
  summary: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const featureGrid: Feature[] = [
  {
    title: "Shared Budget Planning",
    summary: "Recurring income and expenses stay organized by entity with explicit ownership and history.",
    icon: Wallet,
  },
  {
    title: "Team-Ready Access Control",
    summary: "Entity-scoped invites and server-validated permissions keep sensitive actions tightly controlled.",
    icon: ShieldCheck,
  },
  {
    title: "Manual Account Purposes",
    summary:
      "User-defined accounts can be marked for income, expense funding, credit cards, payoff reserves, or other tracking.",
    icon: Landmark,
  },
  {
    title: "Monthly Movement Reports",
    summary:
      "Manual monthly reports turn expected expenses and real balances into clear movement recommendations.",
    icon: BarChart3,
  },
];

const operatingFlow = [
  "Create a household or business entity with clear ownership",
  "Invite collaborators with explicit roles",
  "Plan recurring income and expenses by cadence",
  "Generate a monthly report for recommended funds movement",
];

/**
 * Marketing experience shown to visitors before authentication.
 */
export function MarketingLanding() {
  return (
    <div className="space-y-5">
      <section className="reveal-up rounded-3xl border border-line/80 bg-surface/90 p-6 shadow-sm sm:p-10">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-accent-strong uppercase">
              Financial collaboration platform
            </p>
            <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">
              Finance operations built for teams, not spreadsheets.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground/80 sm:text-base">
              Our Ledger unifies household and business cash movement into one secure operating layer. Invite
              collaborators, control permissions, and keep every transaction backed by context.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="px-5 py-2.5" variant="primary">
                <Link href="/signin">
                  Start Secure Workspace
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Button>
              <Button asChild className="px-5 py-2.5" variant="secondary">
                <a href="#security">Security Architecture</a>
              </Button>
            </div>
          </div>
          <Card className="reveal-up reveal-delay-1" title="Monthly Movement Report">
            <ul className="space-y-3 text-sm">
              {proofPoints.map((item) => (
                <li key={item.label} className="rounded-xl border border-line bg-surface px-3 py-2">
                  <p className="text-xs tracking-[0.12em] text-foreground/70 uppercase">{item.label}</p>
                  <p className="mt-1 font-medium">{item.value}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {featureGrid.map((feature, index) => (
          <Card key={feature.title} className={`reveal-up ${index > 1 ? "reveal-delay-2" : "reveal-delay-1"}`}>
            <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-accent/12 text-accent">
              <feature.icon className="size-5" />
            </span>
            <h3 className="mt-4 font-serif text-2xl">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">{feature.summary}</p>
          </Card>
        ))}
      </section>

      <section className="reveal-up reveal-delay-2 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Card title="How Teams Run Our Ledger">
          <ol className="space-y-3 text-sm leading-relaxed">
            {operatingFlow.map((step, idx) => (
              <li key={step} className="flex gap-3 rounded-xl border border-line bg-surface px-3 py-2">
                <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-semibold text-accent-strong">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="bg-surface-muted/45" title="Built for Financial Trust">
          <div id="security" className="space-y-3 text-sm leading-relaxed text-foreground/85">
            <p>Secure identity with server-side session validation.</p>
            <p>Deny-by-default authorization and ownership checks on protected operations.</p>
            <p>Private document storage and auditable access patterns.</p>
            <p>Dedicated infrastructure controls for storage and delivery governance.</p>
          </div>
          <div className="mt-4">
            <Button asChild variant="secondary">
              <Link href="/signin">Sign In</Link>
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
