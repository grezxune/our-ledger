import Link from "next/link";
import type { ComponentType } from "react";
import { BarChart3, Landmark, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Feature {
  title: string;
  summary: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const FEATURES: Feature[] = [
  {
    title: "Plan the month",
    summary: "Set recurring income and expenses once. Every month starts from your plan, not a blank page.",
    icon: Wallet,
  },
  {
    title: "Track real accounts",
    summary: "Add the accounts you actually use and mark what each one is for — bills, savings, or a card you pay off.",
    icon: Landmark,
  },
  {
    title: "See what to move",
    summary: "Compare the plan against real balances and get a clear list of transfers to make.",
    icon: BarChart3,
  },
  {
    title: "Share it properly",
    summary: "Invite a partner, family member, or bookkeeper with the access level you choose.",
    icon: Users,
  },
];

const STEPS = [
  "Create a household or business",
  "Add your accounts and monthly plan",
  "Invite whoever shares the money",
  "Check the monthly report and move funds",
];

/**
 * Marketing landing shown to signed-out visitors.
 */
export function MarketingLanding() {
  return (
    <div className="space-y-16 sm:space-y-24">
      <section className="max-w-2xl pt-4 sm:pt-10">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Shared money, without the guesswork.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-foreground/65">
          Our Ledger keeps household and business finances in one place, so everyone who shares the money
          can see the plan, the balances, and what needs to move this month.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button asChild ariaLabel="Open sign in page" size="lg">
            <Link href="/signin">Get started</Link>
          </Button>
          <Button asChild ariaLabel="See how Our Ledger works" size="lg" variant="secondary">
            <a href="#how-it-works">How it works</a>
          </Button>
        </div>
      </section>

      <section aria-labelledby="features-heading">
        <h2 className="sr-only" id="features-heading">
          What Our Ledger does
        </h2>
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div key={feature.title}>
              <feature.icon aria-hidden className="size-5 text-accent-strong" />
              <h3 className="mt-4 text-base font-semibold tracking-tight">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">{feature.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-it-works-heading" className="border-t border-line pt-12" id="how-it-works">
        <h2 className="text-2xl font-semibold tracking-tight" id="how-it-works-heading">
          How it works
        </h2>
        <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li className="flex gap-3" key={step}>
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-strong"
              >
                {index + 1}
              </span>
              <span className="text-sm leading-relaxed text-foreground/70">{step}</span>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <Button asChild ariaLabel="Open sign in page">
            <Link href="/signin">Get started</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
