"use client";

import { voice } from "@/content/voice";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type DeleteAccountDialogProps = {
  open: boolean;
  password: string;
  error: string | null;
  busy: boolean;
  onPasswordChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
};

type DeleteAccountFieldProps = {
  password: string;
  error: string | null;
  onChange: (value: string) => void;
};

/**
 * The current-password check of the dialog, on its own so it can be rendered without the portal.
 */
export function DeleteAccountField({ password, error, onChange }: DeleteAccountFieldProps) {
  return (
    <Field id="delete-password" label={voice.account.delete.password} required error={error}>
      {(describedBy, invalid) => (
        <Input
          id="delete-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
          value={password}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
        />
      )}
    </Field>
  );
}

/**
 * Strong confirmation: the destructive button stays disabled until the current password is typed.
 */
export function DeleteAccountDialog({
  open,
  password,
  error,
  busy,
  onPasswordChange,
  onConfirm,
  onCancel,
}: DeleteAccountDialogProps) {
  const copy = voice.account.delete;
  return (
    <ConfirmDialog
      open={open}
      title={copy.title}
      description={copy.description}
      confirmLabel={copy.confirm}
      cancelLabel={copy.cancel}
      busy={busy}
      confirmDisabled={password === ""}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      <DeleteAccountField password={password} error={error} onChange={onPasswordChange} />
    </ConfirmDialog>
  );
}
