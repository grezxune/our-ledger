import type { ReactNode } from "react";
import type { Session } from "next-auth";
import { PrimaryHeader } from "@/components/layout/primary-header";
import { ToastCenter } from "@/components/ui/toast-center";

interface AppShellProps {
  session: Session | null;
  children: ReactNode;
}

/**
 * App frame: a full-bleed sticky header over a width-constrained content column.
 */
export function AppShell({ session, children }: AppShellProps) {
  const isAuthenticated = Boolean(session?.user?.email);
  const isSuperAdmin = session?.user?.platformRole === "super_admin";

  return (
    <div className="flex min-h-screen flex-col">
      <ToastCenter />
      <PrimaryHeader
        email={session?.user?.email}
        image={session?.user?.image}
        isAuthenticated={isAuthenticated}
        isSuperAdmin={isSuperAdmin}
        name={session?.user?.name}
      />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
