"use client";

import { useState } from "react";
import { voice } from "@/content/voice";
import { legal } from "@/content/voice-legal";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { errorMessage } from "@/lib/api";
import { login, register } from "@/lib/api-auth";
import { passwordTooLong } from "@/lib/password";
import { safeNextPath } from "@/lib/safe-next";

type AuthFormProps = { mode: "login" | "register" };

const OTHER_HREF = { login: "/inscription", register: "/connexion" };

/**
 * Picks the field under which an API error is shown: e-mail errors under the e-mail field,
 * everything else under the password.
 */
function errorField(message: string): "email" | "password" {
  return /e-?mail|adresse/i.test(message) ? "email" : "password";
}

export function AuthForm({ mode }: AuthFormProps) {
  const copy = voice.auth[mode];
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn } = useAuth();
  const next = safeNextPath(searchParams.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorSeq, setErrorSeq] = useState(0);
  const [busy, setBusy] = useState(false);
  const otherHref =
    next === "/" ? OTHER_HREF[mode] : `${OTHER_HREF[mode]}?next=${encodeURIComponent(next)}`;
  const errorOn = error ? errorField(error) : null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordTooLong(password)) {
      setError(voice.auth.passwordTooLong);
      setErrorSeq((current) => current + 1);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const response =
        mode === "login"
          ? await login(email.trim(), password)
          : await register(email.trim(), password, displayName.trim());
      signIn(response.user);
      router.replace(next);
    } catch (caught) {
      setError(errorMessage(caught, voice.auth.failed));
      setErrorSeq((current) => current + 1);
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {mode === "register" ? (
          <Field id="display_name" label={voice.auth.name} required>
            {(describedBy) => (
              <Input
                id="display_name"
                name="display_name"
                autoComplete="nickname"
                required
                maxLength={80}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                aria-describedby={describedBy}
              />
            )}
          </Field>
        ) : null}
        <Field
          id="email"
          key={errorOn === "email" ? `email-${errorSeq}` : "email"}
          className={errorOn === "email" ? "shake" : undefined}
          label={voice.auth.email}
          required
          error={errorOn === "email" ? error : null}
        >
          {(describedBy, invalid) => (
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete={mode === "login" ? "username" : "email"}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
            />
          )}
        </Field>
        <Field
          id="password"
          key={errorOn === "password" ? `password-${errorSeq}` : "password"}
          className={errorOn === "password" ? "shake" : undefined}
          label={voice.auth.password}
          hint={mode === "register" ? voice.auth.passwordHint : undefined}
          error={errorOn === "password" ? error : null}
          required
        >
          {(describedBy, invalid) => (
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
            />
          )}
        </Field>
        <Button type="submit" variant="primary" size="hero" block disabled={busy} className="mt-1">
          {busy ? copy.busy : copy.submit}
        </Button>
      </form>
      <p className="text-secondary flex min-h-11 flex-wrap items-center justify-center gap-x-1.5 text-center text-soft">
        {copy.otherText}
        <Link href={otherHref} className="text-link">
          {copy.otherLabel}
        </Link>
      </p>
      {mode === "register" ? (
        <p className="text-small text-center text-soft">
          {legal.links.prefix}{" "}
          <Link href="/mentions-legales" className="text-link">
            {legal.links.mentions}
          </Link>{" "}
          et{" "}
          <Link href="/politique-de-confidentialite" className="text-link">
            {legal.links.privacy}
          </Link>
          .
        </p>
      ) : null}
      {next !== "/" ? (
        <p className="text-small border-t border-line pt-4 leading-[1.5] text-soft">
          {voice.auth.nextNotice}
        </p>
      ) : null}
    </div>
  );
}
