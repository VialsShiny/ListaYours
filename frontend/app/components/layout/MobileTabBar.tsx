"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  Bookmark,
  Gift,
  LayoutDashboard,
  LogIn,
  UserPlus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { voice } from "@/content/voice";
import { isActiveHref, type NavRole } from "@/lib/nav-links";

type MobileTabBarProps = {
  role: NavRole;
  listHref: string | null;
  pathname: string | null;
  menu: React.ReactNode;
};

type Tab = { href: string; label: string; icon: LucideIcon };

const GIFT_PAGE = /^\/l\/[^/]+\/c\//;

/** The gift page keeps its own fixed action bar, so the tab bar steps aside there. */
export function hidesTabBar(pathname: string | null): boolean {
  return pathname !== null && GIFT_PAGE.test(pathname);
}

function tabsFor(role: NavRole, listHref: string | null): Tab[] {
  const t = voice.nav.tabs;
  const second: Tab =
    role === "owner"
      ? { href: "/tableau-de-bord", label: t.dashboard, icon: LayoutDashboard }
      : role === "visitor"
        ? { href: "/mes-reservations", label: t.reservations, icon: Bookmark }
        : { href: "/connexion", label: t.login, icon: LogIn };
  const third: Tab =
    role === "anonymous"
      ? { href: "/inscription", label: t.register, icon: UserPlus }
      : { href: "/parametres/compte", label: t.account, icon: UserRound };
  return [{ href: listHref ?? "/", label: t.list, icon: Gift }, second, third];
}

/**
 * Bottom tab bar under 768px: the list, the role's main page, the account (or sign-in) and the
 * full-screen menu, which keeps the theme, the language and the sign-out. Its height is
 * `--tab-bar-h`, which the sticky bars, sheets, toasts and page padding sit above.
 */
export function MobileTabBar({ role, listHref, pathname, menu }: MobileTabBarProps) {
  const hidden = hidesTabBar(pathname);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-tab-bar-hidden", hidden);
    return () => document.documentElement.removeAttribute("data-tab-bar-hidden");
  }, [hidden]);
  if (hidden) return null;
  return (
    <nav aria-label={voice.nav.tabs.label} className="tab-bar md:hidden">
      <ul className="tab-bar-list">
        {tabsFor(role, listHref).map((tab) => (
          <li key={tab.label}>
            <Link
              href={tab.href}
              className="tab-bar-item"
              aria-current={isActiveHref(tab.href, pathname) ? "page" : undefined}
            >
              <tab.icon aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          </li>
        ))}
        <li>{menu}</li>
      </ul>
    </nav>
  );
}
