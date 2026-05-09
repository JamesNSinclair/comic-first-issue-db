"use client";

import { Bell, Clapperboard, LayoutDashboard, Search, Settings, Sparkles, Tv } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationBell } from "@/components/profile/NotificationBell";
import { ProfileSummary } from "@/components/profile/ProfileSummary";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/comics", label: "Comics", icon: Sparkles },
  { href: "/movies", label: "Movies", icon: Clapperboard },
  { href: "/tv", label: "TV", icon: Tv },
  { href: "/anime", label: "Anime", icon: Sparkles },
  { href: "/search", label: "Search", icon: Search }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/88 backdrop-blur-xl light:border-black/10 light:bg-white/88">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2 text-sm font-black uppercase tracking-[0.2em] text-accent">
            <Sparkles size={18} />
            Fandom Roundup
          </Link>

          <nav className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto md:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-bold transition",
                    active
                      ? "bg-accent text-ink"
                      : "text-white/70 hover:bg-white/10 hover:text-white light:text-ink/70 light:hover:bg-black/5"
                  )}
                >
                  <Icon size={16} />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <NotificationBell />
            <Link
              href="/notifications"
              title="Notifications"
              className="inline-flex size-10 items-center justify-center rounded-md border border-white/10 bg-white/[0.06] text-white transition hover:border-accent/60 hover:text-accent light:border-black/10 light:bg-black/[0.04] light:text-ink"
            >
              <Bell size={18} />
            </Link>
            <Link
              href="/settings"
              title="Settings"
              className="inline-flex size-10 items-center justify-center rounded-md border border-white/10 bg-white/[0.06] text-white transition hover:border-accent/60 hover:text-accent light:border-black/10 light:bg-black/[0.04] light:text-ink"
            >
              <Settings size={18} />
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3 md:hidden">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-bold text-white/75 light:border-black/10 light:text-ink/75"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </header>

      {children}

      <footer className="border-t border-white/10 px-4 py-6 text-sm text-white/50 light:border-black/10 light:text-ink/55 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>Fandom Roundup tracks releases locally in this browser. No signup required.</span>
          <ProfileSummary />
        </div>
      </footer>
    </div>
  );
}
