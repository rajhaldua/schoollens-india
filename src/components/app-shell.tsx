"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SearchIcon,
  BuildingIcon,
  WalletIcon,
  BrainResearchIcon,
  ShieldCheckIcon,
  MenuIcon,
  UserBadgeCheckIcon,
} from "@/components/icons";
import { useCompare } from "@/components/compare-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const NAV_ITEMS = [
  { href: "/explore", label: "Explore", icon: SearchIcon },
  { href: "/compare", label: "Compare", icon: BuildingIcon },
  { href: "/diary", label: "Diary", icon: WalletIcon },
  { href: "/ai-matcher", label: "AI Match", icon: BrainResearchIcon },
  { href: "/admin", label: "Admin", icon: ShieldCheckIcon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { selectedIds, clearCompare } = useCompare();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/explore"
      ? pathname === "/explore" || pathname.startsWith("/schools")
      : pathname.startsWith(href);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      {/* Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-[100] border-b border-border bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3">
          <Link
            href="/"
            className="inline-flex items-center text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-[8px]"
          >
            <span className="text-2xl font-bold tracking-tight text-[#3C4043]">
              SchoolLens
            </span>
          </Link>

          {/* Single semantic primary navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-[8px] px-3.5 py-2 text-sm transition-colors duration-200 ${
                    active
                      ? "bg-[#4285F4]/10 font-medium text-[#4285F4]"
                      : "font-normal text-foreground hover:bg-[#F8F9FA]"
                  }`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.href === "/compare" && selectedIds.length > 0 && (
                    <Badge variant="secondary" className="ml-0.5 px-1.5 py-0 text-xs rounded-[8px]">
                      {selectedIds.length}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/signup" className="hidden sm:inline-flex">
              <Button
                size="sm"
                className="rounded-[8px] bg-[#4285F4] px-4 text-white font-semibold hover:bg-[#3574E2] gap-1.5 transition-all duration-200 active:translate-y-[1px]"
              >
                <UserBadgeCheckIcon className="size-4" aria-hidden="true" />
                <span>Sign Up / Login</span>
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Menu"
              className="inline-flex md:hidden items-center justify-center rounded-lg border border-border bg-card p-2 text-foreground"
            >
              <MenuIcon className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Quick Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-card px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2">
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground"
              >
                <UserBadgeCheckIcon className="size-4" aria-hidden="true" />
                <span>Sign Up / Login (OTP or Google)</span>
              </Link>
              <Link
                href="/diary#verify"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2.5 text-sm font-medium text-primary"
              >
                <ShieldCheckIcon className="size-4" aria-hidden="true" />
                <span>Verify Parent Association (Private)</span>
              </Link>
              <Link
                href="/compare"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-medium"
              >
                <span>Compare Selected Schools</span>
                <Badge variant="secondary">{selectedIds.length}/3</Badge>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-[1280px] px-6 py-8 pb-28 md:pb-14">
        {children}
      </main>

      {/* Sticky Compare Bar (Desktop + Above Mobile Bottom Bar) */}
      {selectedIds.length > 0 && pathname !== "/compare" && (
        <div className="fixed bottom-16 left-0 right-0 z-30 mx-auto max-w-md px-3 md:bottom-5 md:left-auto md:right-6 md:px-0">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5 shadow-lg">
            <div className="flex items-center gap-2 text-sm">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {selectedIds.length}
              </span>
              <span className="font-medium text-foreground">
                {selectedIds.length === 1 ? "1 school selected" : `${selectedIds.length} schools selected`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={clearCompare} className="h-8 px-2 text-xs">
                Clear
              </Button>
              <Link href="/compare">
                <Button size="sm" className="h-8">
                  Compare
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur-sm md:hidden"
        style={{
          paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))",
          paddingLeft: "max(0.5rem, env(safe-area-inset-left, 0px))",
          paddingRight: "max(0.5rem, env(safe-area-inset-right, 0px))",
        }}
      >
        <ul className="grid grid-cols-5 gap-1 px-1 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-medium transition-colors ${
                    active ? "bg-primary/10 text-primary" : "text-muted-foreground"
                  }`}
                >
                  <div className="relative">
                    <Icon className="size-5" aria-hidden="true" />
                    {item.href === "/compare" && selectedIds.length > 0 && (
                      <span className="absolute -right-2 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                        {selectedIds.length}
                      </span>
                    )}
                  </div>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
