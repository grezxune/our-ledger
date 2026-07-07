"use client";

import { useCallback, useEffect, useRef } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useSession } from "next-auth/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { AppUser } from "@/lib/domain/types";

type AuthenticatedArgs<T extends Record<string, unknown>> = T & { userId: Id<"users"> };

interface UseAuthUserResult {
  userId: Id<"users"> | null;
  user: AppUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  authArgs: <T extends Record<string, unknown>>(args: T) => AuthenticatedArgs<T> | "skip";
}

/**
 * Resolves canonical authenticated user identity for Convex client queries/mutations.
 */
export function useAuthUser(): UseAuthUserResult {
  const { data: session, status } = useSession();
  // Convex auth state reflects whether the minted Convex JWT is attached to the
  // client. NextAuth can report "authenticated" a beat before the Convex token
  // lands, so authenticated queries must wait on this — not just the session.
  const { isAuthenticated: isConvexAuthenticated, isLoading: isConvexAuthLoading } = useConvexAuth();
  const email = session?.user?.email?.trim().toLowerCase() || null;
  const ensureUser = useMutation(api.users.mutations.ensureUser);
  const ensureInFlightRef = useRef<string | null>(null);

  const isSessionAuthenticated = status === "authenticated" && Boolean(email);
  // Only issue the bootstrap query once the Convex client has a verified identity,
  // otherwise the server rejects it with "Authentication required".
  const canQueryConvex = isSessionAuthenticated && isConvexAuthenticated;
  const user = useQuery(
    api.users.queries.getByEmail,
    canQueryConvex && email ? { email } : "skip",
  );

  const isSessionLoading = status === "loading";
  const isAuthenticated = isSessionAuthenticated;
  const isLoading =
    isSessionLoading ||
    (isSessionAuthenticated && (isConvexAuthLoading || !isConvexAuthenticated)) ||
    (canQueryConvex && user === undefined);
  const userId = (user?.id as Id<"users"> | undefined) ?? null;
  const appUser: AppUser | null = user
    ? {
        id: user.id,
        email: user.email,
        name: user.name,
        platformRole: user.platformRole,
      }
    : null;

  useEffect(() => {
    // Provision the user record only once Convex has a verified identity and the
    // lookup has resolved to "no user yet" (null, not the pending undefined).
    if (!email || !canQueryConvex || user !== null) {
      return;
    }
    if (ensureInFlightRef.current === email) {
      return;
    }

    ensureInFlightRef.current = email;
    void ensureUser({
      email,
      name: session.user?.name ?? undefined,
      platformRole: session.user?.platformRole === "super_admin" ? "super_admin" : "user",
    }).finally(() => {
      ensureInFlightRef.current = null;
    });
  }, [canQueryConvex, email, ensureUser, session?.user?.name, session?.user?.platformRole, user]);

  const authArgs = useCallback(
    <T extends Record<string, unknown>>(args: T): AuthenticatedArgs<T> | "skip" => {
      if (!userId) {
        return "skip";
      }

      return {
        ...args,
        userId,
      };
    },
    [userId],
  );

  return {
    userId,
    user: appUser,
    isLoading,
    isAuthenticated,
    authArgs,
  };
}
