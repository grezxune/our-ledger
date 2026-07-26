"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import { House, Menu, Plus, ScrollText, Shield, X } from "lucide-react";
import { PRODUCT_NAME } from "@/lib/household-principles";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo-mark";
import { UserAvatarMenu } from "@/components/layout/user-avatar-menu";

interface PrimaryHeaderProps {
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  email?: string | null;
  image?: string | null;
  name?: string | null;
}

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  match: "exact" | "prefix";
}

function isActiveRoute(pathname: string, href: string, match: NavItem["match"]): boolean {
  if (pathname === href) {
    return true;
  }
  if (match !== "prefix") {
    return false;
  }
  return pathname.startsWith(`${href}/`);
}

/**
 * Flat, full-bleed application header with inline desktop nav and a mobile drawer.
 */
export function PrimaryHeader({ isAuthenticated, isSuperAdmin, email, image, name }: PrimaryHeaderProps) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navItems = useMemo<NavItem[]>(
    () => [
      { href: "/", label: isAuthenticated ? "Dashboard" : "Home", icon: House, match: "exact" },
      ...(isAuthenticated ? [{ href: "/audits", label: "Audits", icon: ScrollText, match: "prefix" as const }] : []),
    ],
    [isAuthenticated],
  );

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link
          aria-label={isAuthenticated ? "Open dashboard" : "Open home"}
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          href="/"
        >
          <LogoMark className="size-6 shrink-0 text-accent" />
          <span className="text-[15px] font-semibold tracking-tight">{PRODUCT_NAME}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = isActiveRoute(pathname, item.href, item.match);
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
                  isActive ? "text-foreground" : "text-foreground/60 hover:bg-surface-muted hover:text-foreground"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {/*
           * Desktop actions live in a wrapper rather than carrying `hidden md:inline-flex`
           * themselves: Button's base class already sets `inline-flex`, and both are
           * unvariated display utilities, so Tailwind's source order — not class order —
           * would decide the winner and leak these onto mobile.
           */}
          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <>
                <Button asChild ariaLabel="Create a new entity" size="sm">
                  <Link href="/entity/create">
                    <Plus aria-hidden className="size-4" />
                    New Entity
                  </Link>
                </Button>
                {isSuperAdmin ? (
                  <Button
                    asChild
                    ariaLabel="Open admin storage settings"
                    iconOnly
                    size="sm"
                    tooltip="Admin"
                    variant="secondary"
                  >
                    <Link href="/admin/storage">
                      <Shield aria-hidden className="size-4" />
                    </Link>
                  </Button>
                ) : null}
                <UserAvatarMenu email={email} image={image} name={name} />
              </>
            ) : (
              <Button asChild ariaLabel="Open sign in page" size="sm">
                <Link href="/signin">Sign In</Link>
              </Button>
            )}
          </div>

          <Button
            aria-controls="mobile-site-nav"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="md:hidden"
            iconOnly
            onClick={() => setIsMenuOpen((open) => !open)}
            type="button"
            variant="secondary"
          >
            {isMenuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </Button>
        </div>
      </div>

      <MobileNavDrawer
        email={email}
        isAuthenticated={isAuthenticated}
        isSuperAdmin={isSuperAdmin}
        navItems={navItems}
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
    </header>
  );
}
