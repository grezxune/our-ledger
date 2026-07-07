"use client";

import Link from "next/link";
import { type ComponentType } from "react";
import { createPortal } from "react-dom";
import { FolderPlus, LogIn, LogOut, Shield, X } from "lucide-react";
import { PRODUCT_MOTTO, PRODUCT_NAME } from "@/lib/household-principles";
import { Button } from "@/components/ui/button";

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

const mobileNavLink =
  "inline-flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/80 transition hover:bg-surface-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const primaryAction =
  "inline-flex items-center gap-2 rounded-full bg-action-primary px-4 py-2 text-sm font-semibold text-action-primary-foreground transition hover:bg-action-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const sectionLabel = "px-3 text-[0.65rem] font-semibold tracking-[0.16em] text-foreground/55 uppercase";

/**
 * Right-side mobile nav drawer rendered through a portal.
 */
export function MobileNavDrawer({ open, isAuthenticated, isSuperAdmin, email, navItems, onClose }: MobileNavDrawerProps) {
  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <>
      <Button
        aria-label="Close menu overlay"
        className="fixed inset-0 z-40 bg-foreground/35 backdrop-blur-[2px] xl:hidden"
        type="button"
        unstyled
        onClick={onClose}
      />
      <aside
        aria-label="Mobile navigation"
        className="fixed inset-y-0 right-0 z-50 h-[100dvh] w-[min(88vw,22rem)] overflow-y-auto border-l border-line/80 bg-surface p-5 shadow-2xl xl:hidden"
        id="mobile-site-nav"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex items-start justify-between">
            <div>
              <span className="font-serif text-xl">{PRODUCT_NAME}</span>
              <p className="mt-0.5 font-serif text-[0.68rem] italic tracking-[0.1em] text-foreground/60">
                {PRODUCT_MOTTO}
              </p>
            </div>
            <Button
              aria-label="Close mobile menu"
              className="inline-flex size-9 items-center justify-center rounded-full text-foreground/75 transition hover:bg-surface-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              iconOnly
              type="button"
              onClick={onClose}
            >
              <X aria-hidden className="size-5" />
            </Button>
          </div>

          <nav className="mt-6 grid gap-1" onClick={onClose}>
            <p className={`${sectionLabel} mb-1`}>Navigate</p>
            {navItems.map((item) => (
              <Button asChild className={mobileNavLink} key={item.href} variant="secondary">
                <Link href={item.href}>
                  <item.icon aria-hidden className="size-4" />
                  {item.label}
                </Link>
              </Button>
            ))}
            {isAuthenticated ? (
              <Button asChild className={mobileNavLink} variant="secondary">
                <Link href="/entity/create">
                  <FolderPlus aria-hidden className="size-4" />
                  Create Entity
                </Link>
              </Button>
            ) : null}
            {isSuperAdmin ? (
              <Button asChild className={mobileNavLink} variant="secondary">
                <Link href="/admin/storage">
                  <Shield aria-hidden className="size-4" />
                  Admin Storage
                </Link>
              </Button>
            ) : null}
          </nav>

          <div className="mt-auto border-t border-line/80 pt-4">
            {isAuthenticated ? (
              <>
                <p className={sectionLabel}>Account</p>
                {email ? <p className="mt-1 truncate px-3 text-xs text-foreground/65">{email}</p> : null}
                <Button asChild className={`${mobileNavLink} mt-1`} variant="secondary">
                  <Link href="/api/auth/signout?callbackUrl=/">
                    <LogOut aria-hidden className="size-4" />
                    Sign Out
                  </Link>
                </Button>
              </>
            ) : (
              <Button asChild className={primaryAction}>
                <Link href="/signin">
                  <LogIn aria-hidden className="size-4" />
                  Sign In
                </Link>
              </Button>
            )}
          </div>
        </div>
      </aside>
    </>,
    document.body,
  );
}
