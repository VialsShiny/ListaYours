"use client";

import { voice } from "@/content/voice";
import { AccountPage } from "@/components/account/AccountPage";
import { PageHero } from "@/components/layout/PageHero";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useState } from "react";

/**
 * Account route: anonymous readers are sent to the sign-in page by the shared guard, except
 * right after the user deletes the account, when the delete form sends them home itself.
 */
export function AccountView() {
  const [leaving, setLeaving] = useState(false);
  const { status, user } = useRequireAuth(!leaving);
  const ready = status === "authenticated" && user !== null;

  return (
    <>
      <PageHero eyebrow={voice.account.eyebrow} title={voice.account.title}>
        <p className="text-secondary mt-5 max-w-prose text-soft">{voice.account.intro}</p>
      </PageHero>
      {ready ? (
        <AccountPage user={user} onLeave={() => setLeaving(true)} />
      ) : (
        <section className="container flex-1 pt-8 md:pt-10">
          <p className="text-secondary text-soft">
            {status === "anonymous" ? voice.reservations.redirect : voice.reservations.checking}
          </p>
        </section>
      )}
    </>
  );
}
