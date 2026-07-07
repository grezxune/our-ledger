"use client";

import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { SessionProvider, useSession } from "next-auth/react";

interface ConvexAuthProviderProps {
  children: ReactNode;
}

interface ConvexTokenResponse {
  token?: string;
}

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;

function useNextAuthConvexAuth() {
  const { status } = useSession();
  const isLoading = status === "loading";
  const isAuthenticated = status === "authenticated";

  const fetchAccessToken = useCallback(
    async ({ forceRefreshToken }: { forceRefreshToken: boolean }): Promise<string | null> => {
      if (!isAuthenticated) {
        return null;
      }

      const response = await fetch(
        `/api/auth/convex/token${forceRefreshToken ? "?refresh=1" : ""}`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as ConvexTokenResponse;
      return typeof payload.token === "string" ? payload.token : null;
    },
    [isAuthenticated],
  );

  return {
    isLoading,
    isAuthenticated,
    fetchAccessToken,
  };
}

function ConvexAuthBridge({ children }: ConvexAuthProviderProps) {
  // Construct the client only when the URL is present. A missing
  // NEXT_PUBLIC_CONVEX_URL (e.g. a deploy env that hasn't been configured) must
  // not crash static prerendering of pages that don't use Convex.
  const convex = useMemo(() => (CONVEX_URL ? new ConvexReactClient(CONVEX_URL) : null), []);
  if (!convex) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "NEXT_PUBLIC_CONVEX_URL is not set; Convex-backed features are disabled until it is configured.",
      );
    }
    return <>{children}</>;
  }
  return (
    <ConvexProviderWithAuth client={convex} useAuth={useNextAuthConvexAuth}>
      {children}
    </ConvexProviderWithAuth>
  );
}

/**
 * Provides NextAuth session context and Convex authenticated client context to the app.
 */
export function ConvexAuthProvider({ children }: ConvexAuthProviderProps) {
  return (
    <SessionProvider>
      <ConvexAuthBridge>{children}</ConvexAuthBridge>
    </SessionProvider>
  );
}
