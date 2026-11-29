"use client";

import { useState } from "react";
import { voice } from "@/content/voice";
import dynamic from "next/dynamic";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CategoryAddForm } from "@/components/dashboard/CategoryAddForm";
import { CategoryRow } from "@/components/dashboard/CategoryRow";
import type { OwnerStore } from "@/hooks/use-owner-data";
import { useUndoDelete } from "@/hooks/use-undo-delete";
import { deleteCategory, renameCategory, reorderCategories } from "@/lib/api-owner";
import type { Category, OwnerGift } from "@/lib/types";
import { sortByPosition } from "@/lib/reorder";

const SortableList = dynamic(
  () => import("@/components/dashboard/SortableList").then((module) => module.SortableList),
  { ssr: false },
);

type CategoryManagerProps = { store: OwnerStore; categories: Category[]; gifts: OwnerGift[] };

export function CategoryManager({ store, categories, gifts }: CategoryManagerProps) {
  const ordered = sortByPosition(categories);
  const [toConfirm, setToConfirm] = useState<Category | null>(null);
  const byId = new Map(ordered.map((category) => [category.id, category]));

  function countFor(category: Category) {
    return gifts.filter((gift) => String(gift.category_id) === String(category.id)).length;
  }

  function reorder(ids: Array<Category["id"]>) {
    void store.run(() => reorderCategories(ids), voice.dashboard.categories.reorderFailed);
  }

  const removal = useUndoDelete<Category["id"]>(async (id) => {
    const { ok } = await store.run(
      () => deleteCategory(id),
      voice.dashboard.categories.deleteFailed,
    );
    return ok;
  });
  const shown = ordered.filter((category) => !removal.pending.includes(category.id));

  function remove(category: Category) {
    setToConfirm(null);
    removal.schedule(category.id, voice.dashboard.categories.deleted(category.name));
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <CategoryAddForm store={store} />
      {ordered.length === 0 ? (
        <EmptyState
          title={voice.dashboard.categories.emptyTitle}
          text={voice.dashboard.categories.emptyText}
        />
      ) : (
        <SortableList
          ids={shown.map((category) => category.id)}
          labelOf={(id) => byId.get(id)?.name ?? ""}
          onReorder={reorder}
          className="panel flex flex-col overflow-hidden"
          renderRow={(id, index) => {
            const category = byId.get(id);
            if (!category) return null;
            return (
              <CategoryRow
                key={category.id}
                category={category}
                index={index}
                count={countFor(category)}
                busy={store.busy}
                onRename={async (name) => {
                  const result = await store.run(
                    () => renameCategory(category.id, name),
                    voice.dashboard.categories.renameFailed,
                  );
                  return result.ok;
                }}
                onConfirmDelete={() => setToConfirm(category)}
              />
            );
          }}
        />
      )}
      <ConfirmDialog
        open={toConfirm !== null}
        title={toConfirm ? voice.dashboard.categories.dialogTitle(toConfirm.name) : ""}
        description={voice.dashboard.categories.dialogText}
        busy={store.busy}
        onConfirm={() => toConfirm && remove(toConfirm)}
        onCancel={() => setToConfirm(null)}
      />
    </div>
  );
}
