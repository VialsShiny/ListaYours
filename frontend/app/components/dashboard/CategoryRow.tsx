"use client";

import { useState } from "react";
import { voice } from "@/content/voice";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SwipeRow } from "@/components/dashboard/SwipeRow";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatIndex } from "@/lib/wishlist-navigation";

type CategoryRowProps = {
  category: Category;
  index: number;
  count: number;
  busy: boolean;
  onRename: (name: string) => Promise<boolean>;
  onConfirmDelete: () => void;
};

/**
 * One compact category line; renaming swaps the name for a field that takes its own line on
 * phones (actions below) and a bounded width on desktop.
 */
export function CategoryRow({
  category,
  index,
  count,
  busy,
  onRename,
  onConfirmDelete,
}: CategoryRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(category.name);
  const inputId = `category-${category.id}-name`;

  async function submitRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || trimmed === category.name) {
      setEditing(false);
      return;
    }
    const ok = await onRename(trimmed);
    if (ok) setEditing(false);
  }

  return (
    <SwipeRow
      id={category.id}
      handleLabel={voice.dashboard.categories.reorder(category.name)}
      menuLabel={voice.dashboard.rows.menu(category.name)}
      actions={[
        {
          label: voice.dashboard.categories.rename,
          icon: Pencil,
          onSelect: () => setEditing(true),
        },
        {
          label: voice.dashboard.categories.remove,
          icon: Trash2,
          onSelect: onConfirmDelete,
          destructive: true,
        },
      ]}
      menu={!editing}
      className="list-row list-row-compact"
    >
      <span className={cn("index-tag w-7 shrink-0 text-[14px]", editing && "max-md:hidden")}>
        {formatIndex(index)}
      </span>
      {editing ? (
        <form onSubmit={submitRename} className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <label htmlFor={inputId} className="sr-only">
            {voice.dashboard.categories.renameLabel}
          </label>
          <Input
            id={inputId}
            autoFocus
            value={draft}
            maxLength={80}
            onChange={(event) => setDraft(event.target.value)}
            className="min-h-11 basis-full md:basis-auto md:max-w-[360px] md:flex-1"
          />
          <Button
            type="submit"
            variant="icon"
            aria-label={voice.dashboard.categories.validate}
            disabled={busy}
          >
            <Check aria-hidden="true" />
          </Button>
          <Button
            variant="icon"
            aria-label={voice.dashboard.categories.cancelRename}
            onClick={() => {
              setDraft(category.name);
              setEditing(false);
            }}
          >
            <X aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <>
          <p className="display-card min-w-0 flex-1 truncate text-[16px] md:text-lead">
            {category.name}
          </p>
          <span className="text-small shrink-0 text-soft md:text-[14px]">
            {voice.dashboard.categories.count(count)}
          </span>
        </>
      )}
    </SwipeRow>
  );
}
