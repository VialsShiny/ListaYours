"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { voice } from "@/content/voice";
import { Menu, X } from "lucide-react";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { LocaleSwitch } from "@/components/layout/LocaleSwitch";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { MobileIdentity } from "@/components/layout/MobileIdentity";
import { isActiveHref, type NavModel } from "@/lib/nav-links";
import type { User } from "@/lib/types";

type MobileMenuProps = {
  nav: NavModel;
  pathname: string | null;
  user: User | null;
  avatarUrl: string | null;
  onSignOut: () => void;
};

/**
 * Bottom sheet under 768px, opened from the last tab of `MobileTabBar`: it slides up from the
 * tab bar and can be swiped back down, so the menu visibly arrives and leaves. Large links
 * first, then the theme and the language, then the signed-in identity (or the sign-in actions).
 * The Drawer primitive provides the focus trap, Escape, scroll lock and the swipe; the menu
 * closes on navigation.
 */
export function MobileMenu({ nav, pathname, user, avatarUrl, onSignOut }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Drawer placement="bottom" open={open} onOpenChange={setOpen}>
      <DrawerTrigger className="tab-bar-item" aria-label={voice.nav.openMenu}>
        <Menu aria-hidden="true" />
        <span>{voice.nav.menu}</span>
      </DrawerTrigger>
      <DrawerContent className="md:hidden" aria-label={voice.nav.menuLabel}>
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2">
          <span className="wordmark">{voice.brand}</span>
          <DrawerClose className="btn btn-sm" aria-label={voice.nav.closeMenu}>
            {voice.nav.close}
            <X className="size-4" aria-hidden="true" />
          </DrawerClose>
        </div>
        <DrawerBody className="flex flex-col pt-2 pb-6">
          <nav aria-label={voice.nav.navLabel} className="flex flex-col px-1">
            <ul className="flex flex-col">
              {nav.links.map((item) => (
                <li key={item.href} className="hairline">
                  <Link
                    href={item.href}
                    aria-current={isActiveHref(item.href, pathname) ? "page" : undefined}
                    className="flex min-h-[72px] items-center justify-between gap-4"
                    onClick={() => setOpen(false)}
                  >
                    <span className="display min-w-0 text-[clamp(1.25rem,7vw,2.5rem)] tracking-[-0.045em]">
                      {item.label}
                    </span>
                    <span aria-hidden="true" className="text-[22px] text-accent">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hairline flex flex-col gap-2 pt-4 pb-2">
            <ThemeSwitch />
            <LocaleSwitch />
          </div>
          {user ? (
            <MobileIdentity
              user={user}
              avatarUrl={avatarUrl}
              onNavigate={() => setOpen(false)}
              onSignOut={() => {
                setOpen(false);
                onSignOut();
              }}
            />
          ) : null}
          <div className="flex flex-col gap-3 pt-6">
            {nav.actions.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  index === nav.actions.length - 1
                    ? "btn btn-primary btn-hero"
                    : "btn btn-secondary btn-hero"
                }
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
