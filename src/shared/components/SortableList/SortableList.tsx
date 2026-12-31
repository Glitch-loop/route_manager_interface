"use client";

import { arrayMove, move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";

type SortableListItem = {
  id: string;
  label: string;
};

type SortableListProps = {
  items: SortableListItem[];
  onOrderChange: (items: SortableListItem[]) => void;
  disabled?: boolean;
};

type SortableItemProps = {
  item: SortableListItem;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (from: number, to: number) => void;
};

function SortableItem({ item, index, count, disabled, onMove }: SortableItemProps) {
  const { ref, handleRef, isDragging } = useSortable({ id: item.id, index, disabled });

  return (
    <li ref={ref} className={`flex items-center justify-between gap-2 border-b py-1 ${isDragging ? "opacity-50" : ""}`}>
      <div className="flex min-w-0 items-center gap-2">
        <button ref={handleRef} type="button" aria-label={`Arrastrar ${item.label}`} disabled={disabled}
          className="cursor-grab touch-none rounded px-2 py-1 text-gray-600 disabled:cursor-not-allowed disabled:opacity-50">
          ⋮⋮
        </button>
        <span className="break-words">{item.label}</span>
      </div>
      <div className="flex shrink-0">
        <button type="button" aria-label={`Subir ${item.label}`} disabled={disabled || index === 0}
          onClick={() => onMove(index, index - 1)}
          className="rounded px-3 py-1 text-blue-700 disabled:text-gray-400">↑</button>
        <button type="button" aria-label={`Bajar ${item.label}`} disabled={disabled || index === count - 1}
          onClick={() => onMove(index, index + 1)}
          className="rounded px-3 py-1 text-blue-700 disabled:text-gray-400">↓</button>
      </div>
    </li>
  );
}

export default function SortableList({ items, onOrderChange, disabled = false }: SortableListProps) {
  return (
    <DragDropProvider onDragEnd={(event) => {
      if (disabled || event.canceled) return;
      const reordered = move(items, event);
      if (reordered !== items) onOrderChange(reordered);
    }}>
      <ul>
        {items.map((item, index) => (
          <SortableItem key={item.id} item={item} index={index} count={items.length} disabled={disabled}
            onMove={(from, to) => onOrderChange(arrayMove(items, from, to))} />
        ))}
      </ul>
    </DragDropProvider>
  );
}
