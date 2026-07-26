import Link from "next/link";
import { LogOut } from "lucide-react";

interface UserAvatarMenuProps {
  email?: string | null;
  image?: string | null;
  name?: string | null;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  if (!source) {
    return "U";
  }

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

/**
 * Click-triggered avatar menu for account actions.
 */
export function UserAvatarMenu({ email, image, name }: UserAvatarMenuProps) {
  const initials = getInitials(name, email);

  return (
    <details className="group relative">
      <summary
        aria-label="Account menu"
        className="inline-flex list-none cursor-pointer items-center rounded-full p-0 transition focus:outline-none focus:ring-2 focus:ring-accent-strong [&::-webkit-details-marker]:hidden [&::marker]:hidden"
        title="Open account menu"
      >
        <span
          className="inline-flex size-8 items-center justify-center overflow-hidden rounded-full border border-line bg-accent-soft text-xs font-semibold text-accent-strong"
          style={
            image
              ? {
                  backgroundImage: `url(${image})`,
                  backgroundPosition: "center",
                  backgroundSize: "cover",
                  color: "transparent",
                }
              : undefined
          }
        >
          {initials}
        </span>
      </summary>

      <div className="absolute right-0 z-20 mt-2 w-60 rounded-lg border border-line bg-surface p-1.5 shadow-md">
        <div className="px-2.5 py-2">
          <p className="truncate text-sm font-medium text-foreground">{name || "Signed in"}</p>
          <p className="truncate text-xs text-foreground/60">{email || "Unknown account"}</p>
        </div>
        <div aria-hidden className="my-1 border-t border-line" />
        <Link
          aria-label="Sign out"
          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-foreground/75 transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          href="/api/auth/signout?callbackUrl=/"
        >
          <LogOut aria-hidden className="size-4 text-foreground/45" />
          Sign Out
        </Link>
      </div>
    </details>
  );
}
