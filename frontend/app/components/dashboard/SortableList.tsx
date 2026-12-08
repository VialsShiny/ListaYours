"use client";

import { useEffect, useState } from "react";
import { voice } from "@/content/voice";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@/lib/dnd-modifiers";

type Id = number | string;

type SortableListProps = {
  ids: Id[];
  labelOf: (id: Id) => string;
  onReorder: (ids: Id[]) => void;
  renderRow: (id: Id, index: number) => React.ReactNode;
  className?: string;
};

/**
 * Vertical drag-and-drop sorting with a pointer or the keyboard (dnd-kit). The order is kept
 * locally so a dropped row stays in place while the API call runs, then resyncs from `ids`.
 */
export function SortableList({ ids, labelOf, onReorder, renderRow, className }: SortableListProps) {
  const [order, setOrder] = useState(ids);
  const key = ids.join("|");

  useEffect(() => {
    setOrder(key === "" ? [] : ids);
  }, [key, ids]);

  const position = (id: Id) => order.indexOf(id) + 1;
  const say = voice.dashboard.sort;
  const announcements: Announcements = {
    onDragStart: ({ active }) => say.grabbed(labelOf(active.id), position(active.id), order.length),
    onDragOver: ({ active, over }) =>
      over
        ? say.moved(labelOf(active.id), position(over.id), order.length)
        : say.outside(labelOf(active.id)),
    onDragEnd: ({ active, over }) =>
      over
        ? say.dropped(labelOf(active.id), position(over.id), order.length)
        : say.released(labelOf(active.id)),
    onDragCancel: ({ active }) => say.cancelled(labelOf(active.id)),
  };
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      scrollBehavior: "instant",
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = order.indexOf(active.id);
    const to = order.indexOf(over.id);
    if (from < 0 || to < 0) return;
    const next = arrayMove(order, from, to);
    setOrder(next);
    onReorder(next);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={handleDragEnd}
      accessibility={{
        screenReaderInstructions: { draggable: voice.dashboard.sort.instructions },
        announcements,
      }}
    >
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        <ol className={className}>{order.map((id, index) => renderRow(id, index))}</ol>
      </SortableContext>
    </DndContext>
  );
}
