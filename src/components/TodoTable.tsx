"use client";

import { useMemo } from "react";
import TodoTableHeader from "./TodoTableHeader";
import TodoTableRow from "./TodoTableRow";
import Button from "./ui/Button";

const TodoTable = ({
  items,
  sort,
  toggleSort,
  page,
  pageSize,
  setPage,
  onDragStart,
  onDragOver,
  onDrop,
  onEdit,
  onDelete,
}: {
  items: Todo[];
  sort: SortState;
  toggleSort: (key: SortKey) => void;
  page: number;
  pageSize: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  onDragStart: (id: string) => (e: React.DragEvent) => void;
  onDragOver: (id: string) => (e: React.DragEvent) => void;
  onDrop: (id: string) => (e: React.DragEvent) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <table className="min-w-full text-sm">
        <TodoTableHeader sort={sort} toggleSort={toggleSort} />
        <tbody>
          {pageItems.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                No items found.
              </td>
            </tr>
          )}
          {pageItems.map((todo) => (
            <TodoTableRow
              key={todo.id}
              todo={todo}
              sortMode={sort.mode}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between border-t bg-gray-50 px-4 py-3 text-sm">
        <div className="text-gray-600">
          Showing{" "}
          <span className="font-medium">
            {pageItems.length ? (currentPage - 1) * pageSize + 1 : 0}
          </span>
          –
          <span className="font-medium">
            {(currentPage - 1) * pageSize + pageItems.length}
          </span>{" "}
          of <span className="font-medium">{total}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="disabled:opacity-50"
          >
            Prev
          </Button>
          <span>
            Page <span className="font-medium">{currentPage}</span> /{" "}
            {totalPages}
          </span>
          <Button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="disabled:opacity-50"
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  );
};

export default TodoTable;
