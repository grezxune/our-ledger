"use client";

import Link from "next/link";
import { type ComponentType } from "react";
import { createPortal } from "react-dom";
import { LogOut, Plus, Shield, X } from "lucide-react";
import { PRODUCT_NAME } from "@/lib/household-principles";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo-mark";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

interface MobileNavDrawerProps {
  open: boolean;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  email?: string | null;
  navItems: NavItem[];
  onClose: () => void;
}

const NAV_LINK =
  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-foreground/75 transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong";
const SECTION_LABEL = "px-3 text-xs font-semibold tracking-wide text-foreground/50 uppercase";

/**
 * Right-side mobile navigation drawer rendered through a portal.
 */
export function MobileNavDrawer({ open, isAuthenticated, isSuperAdmin, email, navItems, onClose }: MobileNavDrawerProps) {
  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <>
      <Button
        aria-label="Close menu overlay"
        className="fixed inset-0 z-40 bg-foreground/25 md:hidden"
        type="button"
        unstyled
        onClick={onClose}
      />
      <aside
        aria-label="Mobile navigation"
        className="fixed inset-y-0 right-0 z-50 h-[100dvh] w-[min(88vw,20rem)] overflow-y-auto border-l border-line bg-surface md:hidden"
        id="mobile-site-nav"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
            <span className="flex items-center gap-2.5">
              <LogoMark className="size-6 shrink-0 text-accent" />
              <span className="text-[15px] font-semibold tracking-tight">{PRODUCT_NAME}</span>
            </span>
            <Button aria-label="Close mobile menu" iconOnly onClick={onClose} type="button" variant="ghost">
              <X aria-hidden className="size-5" />
            </Button>
          </div>

          <nav className="grid gap-0.5 p-3" onClick={onClose}>
            {navItems.map((item) => (
              <Link className={NAV_LINK} href={item.href} key={item.href}>
                <item.icon aria-hidden className="size-4 shrink-0 text-foreground/45" />
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <Link className={NAV_LINK} href="/entity/create">
                <Plus aria-hidden className="size-4 shrink-0 text-foreground/45" />
                New Entity
              </Link>
            ) : null}
            {isSuperAdmin ? (
              <Link className={NAV_LINK} href="/admin/storage">
                <Shield aria-hidden className="size-4 shrink-0 text-foreground/45" />
                Admin Storage
              </Link>
            ) : null}
          </nav>

          <div className="mt-auto border-t border-line p-3">
            {isAuthenticated ? (
              <>
                <p className={SECTION_LABEL}>Account</p>
                {email ? <p className="mt-1.5 truncate px-3 text-sm text-foreground/60">{email}</p> : null}
                <Link className={`${NAV_LINK} mt-1.5`} href="/api/auth/signout?callbackUrl=/">
                  <LogOut aria-hidden className="size-4 shrink-0 text-foreground/45" />
                  Sign Out
                </Link>
              </>
            ) : (
              <Button asChild ariaLabel="Open sign in page" className="w-full">
                <Link href="/signin">Sign In</Link>
              </Button>
            )}
          </div>
        </div>
      </aside>
    </>,
    document.body,
  );
}
