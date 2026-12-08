"use client";

import { Suspense } from "react";
import { voice } from "@/content/voice";
import { AuthForm } from "@/components/auth/AuthForm";
import { DisplayTitle } from "@/components/layout/DisplayTitle";
import { MicroLabel } from "@/components/layout/MicroLabel";

/**
 * Two columns on desktop (title left, white card right), one column on phones.
 * `useSearchParams` in the form needs the Suspense boundary.
 */
export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const copy = voice.auth[mode];
  return (
    <section className="container grid flex-1 gap-8 pt-10 md:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start lg:gap-12 lg:pt-20">
      <div className="title-column flex flex-col gap-5 md:gap-7">
        <MicroLabel>{copy.eyebrow}</MicroLabel>
        <DisplayTitle
          size="hero"
          className="text-[clamp(1.625rem,9.4cqw,6.5rem)] tracking-[-0.05em]"
        >
          {copy.title}
        </DisplayTitle>
        <p className="text-[16px] max-w-[34ch] leading-[1.55] text-soft md:text-lead">
          {copy.text}
        </p>
      </div>
      <div className="auth-card">
        <Suspense fallback={<div className="skeleton h-80 w-full" aria-hidden="true" />}>
          <AuthForm mode={mode} />
        </Suspense>
      </div>
    </section>
  );
}
