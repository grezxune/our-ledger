import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getAuthSession } from "@/lib/auth/session";
import { SignInForm } from "@/app/signin/signin-form";

/**
 * Sign-in route backed by Auth.js providers.
 */
export default async function SignInPage() {
  const session = await getAuthSession();
  if (session?.user?.email) {
    redirect("/");
  }
  const showDeveloperAccess = process.env.NODE_ENV !== "production";

  return (
    <AppShell session={session}>
      <div className="mx-auto w-full max-w-sm py-8 sm:py-16">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in to Our Ledger</h1>
          <p className="mt-2 text-sm text-foreground/60">Pick up where your household or business left off.</p>
        </div>
        <div className="mt-8">
          <SignInForm showDeveloperAccess={showDeveloperAccess} />
        </div>
      </div>
    </AppShell>
  );
}
