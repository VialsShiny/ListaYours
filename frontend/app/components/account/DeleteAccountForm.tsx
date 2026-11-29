"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { voice } from "@/content/voice";
import { DeleteAccountDialog } from "@/components/account/DeleteAccountDialog";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { deleteAccount } from "@/lib/api-account";
import { notifySuccess } from "@/lib/toast";

type DeleteAccountFormProps = { onLeave: () => void };

/**
 * Explains the 30-day grace period, then asks for the password before the account is deactivated.
 * On success the API has already cleared the cookie: the page signs out locally and goes home.
 */
export function DeleteAccountForm({ onLeave }: DeleteAccountFormProps) {
  const copy = voice.account.delete;
  const router = useRouter();
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function close() {
    setOpen(false);
    setPassword("");
    setError(null);
  }

  async function handleConfirm() {
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(password);
      onLeave();
      notifySuccess(copy.done);
      router.replace("/");
      signOut();
    } catch (caught) {
      setError(errorMessage(caught, copy.failed));
      setBusy(false);
    }
  }

  return (
    <div className="panel flex max-w-[640px] flex-col gap-5 p-5 md:p-8">
      <p className="text-secondary text-soft">{copy.intro}</p>
      <ul className="text-secondary flex list-disc flex-col gap-2 pl-5 text-soft">
        {copy.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <Button variant="destructive" className="self-start" onClick={() => setOpen(true)}>
        {copy.open}
      </Button>
      <DeleteAccountDialog
        open={open}
        password={password}
        error={error}
        busy={busy}
        onPasswordChange={(value) => {
          setPassword(value);
          setError(null);
        }}
        onConfirm={handleConfirm}
        onCancel={close}
      />
    </div>
  );
}
