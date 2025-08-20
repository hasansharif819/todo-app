/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuid } from "uuid";

// --- Types

type Status = "todo" | "in-progress" | "done";
type Priority = "low" | "medium" | "high";

export type Todo = {
  id: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  createdAt: number;
  order: number; // used for manual ordering / drag & drop
};

// --- Helpers

const STORAGE_KEY = "nextjs-ts-todos";

const saveToStorage = (items: Todo[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

const loadFromStorage = (): Todo[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Todo[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// --- Seed demo data on first run (optional)
const ensureSeeded = (): Todo[] => {
  const existing = loadFromStorage();
  if (existing.length) return existing;
  const now = Date.now();
  const seeded: Todo[] = [
    {
      id: uuid(),
      title: "Set up Next.js project",
      description: "Initialize with Tailwind and TypeScript",
      status: "done",
      priority: "medium",
      createdAt: now - 1000 * 60 * 60 * 24 * 3,
      order: 0,
    },
    {
      id: uuid(),
      title: "Design Todo schema",
      description: "Define fields and types",
      status: "in-progress",
      priority: "high",
      createdAt: now - 1000 * 60 * 60 * 24 * 2,
      order: 1,
    },
    {
      id: uuid(),
      title: "Build CRUD UI",
      description: "Form + table with actions",
      status: "todo",
      priority: "high",
      createdAt: now - 1000 * 60 * 60 * 24 * 1,
      order: 2,
    },
    {
      id: uuid(),
      title: "Add search, sort, pagination",
      description: "Make it snappy",
      status: "todo",
      priority: "medium",
      createdAt: now - 1000 * 60 * 30,
      order: 3,
    },
  ];
  saveToStorage(seeded);
  return seeded;
};

// --- Sort logic

type SortKey = keyof Pick<
  Todo,
  "title" | "status" | "priority" | "createdAt" | "order"
>;
type SortDir = "asc" | "desc";

type SortState = {
  key: SortKey;
  dir: SortDir;
  mode: "column" | "manual"; // manual = drag order by `order`
};

const defaultSort: SortState = {
  key: "createdAt",
  dir: "desc",
  mode: "column",
};

function compare(a: any, b: any) {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}

// --- UI helpers

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700">
      {children}
    </span>
  );
}

function Button(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "ghost" | "danger" | "default";
  }
) {
  const { className = "", variant = "default", ...rest } = props;
  const base =
    "inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm shadow-sm transition active:scale-[.98]";
  const variants: Record<string, string> = {
    default: "bg-white border border-gray-200 hover:bg-gray-50",
    primary: "bg-gray-900 text-white hover:bg-black",
    ghost: "bg-transparent hover:bg-gray-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...rest} />
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-2xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-300 ${
        props.className ?? ""
      }`}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-2xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-300 ${
        props.className ?? ""
      }`}
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-2xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-300 ${
        props.className ?? ""
      }`}
    />
  );
}

// --- Main component

const Todo = () => {
  // data
  const [items, setItems] = useState<Todo[]>([]);
  const [sort, setSort] = useState<SortState>(defaultSort);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // form
  const [form, setForm] = useState<Partial<Todo>>({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  // drag & drop state
  const dragSrcId = useRef<string | null>(null);

  // load once
  useEffect(() => {
    setItems(ensureSeeded());
  }, []);

  // persist
  useEffect(() => {
    saveToStorage(items);
  }, [items]);

  // derived: filtered
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((t) =>
      [t.title, t.description ?? "", t.status, t.priority]
        .join("\n")
        .toLowerCase()
        .includes(q)
    );
  }, [items, query]);

  // derived: sorted
  const sorted = useMemo(() => {
    if (sort.mode === "manual") {
      return [...filtered].sort((a, b) =>
        sort.dir === "asc" ? a.order - b.order : b.order - a.order
      );
    }
    const { key, dir } = sort;
    return [...filtered].sort((a, b) => {
      let av = a[key];
      let bv = b[key];
      // normalize string case
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      const cmp = compare(av, bv);
      return dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sort]);

  // pagination
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage, pageSize]);

  // actions
  const resetForm = () => {
    setForm({ title: "", description: "", status: "todo", priority: "medium" });
    setEditingId(null);
  };

  const createOrUpdate = () => {
    if (!form.title || !form.title.trim()) return;
    if (editingId) {
      setItems((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? ({ ...t, ...form, title: form.title!.trim() } as Todo)
            : t
        )
      );
    } else {
      const maxOrder = items.reduce((m, t) => Math.max(m, t.order), -1);
      const newItem: Todo = {
        id: uuid(),
        title: form.title!.trim(),
        description: form.description?.trim() || "",
        status: (form.status as Status) || "todo",
        priority: (form.priority as Priority) || "medium",
        createdAt: Date.now(),
        order: maxOrder + 1,
      };
      setItems((prev) => [newItem, ...prev]);
    }
    resetForm();
  };

  const startEdit = (id: string) => {
    const t = items.find((x) => x.id === id);
    if (!t) return;
    setEditingId(id);
    setForm({
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
    });
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleSort = (key: SortKey) => {
    setSort((s) => {
      if (s.mode === "manual") return { ...s, mode: "column", key, dir: "asc" };
      if (s.key !== key) return { ...s, key, dir: "asc", mode: "column" };
      return { ...s, dir: s.dir === "asc" ? "desc" : "asc", mode: "column" };
    });
  };

  const switchToManual = () =>
    setSort((s) => ({ ...s, mode: "manual", key: "order", dir: "asc" }));

  // drag handlers (manual mode only)
  const onDragStart = (id: string) => (e: React.DragEvent) => {
    if (sort.mode !== "manual") return e.preventDefault();
    dragSrcId.current = id;
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOverRow = (id: string) => (e: React.DragEvent) => {
    if (sort.mode !== "manual") return;
    e.preventDefault(); // allow drop
    e.dataTransfer.dropEffect = "move";
  };

  const onDropRow = (targetId: string) => (e: React.DragEvent) => {
    if (sort.mode !== "manual") return;
    e.preventDefault();
    const srcId = dragSrcId.current;
    dragSrcId.current = null;
    if (!srcId || srcId === targetId) return;

    // reorder by adjusting `order`. We'll use current sorted (manual) order as truth.
    const current = [...items].sort((a, b) => a.order - b.order);
    const srcIndex = current.findIndex((t) => t.id === srcId);
    const tgtIndex = current.findIndex((t) => t.id === targetId);
    if (srcIndex < 0 || tgtIndex < 0) return;

    const [moved] = current.splice(srcIndex, 1);
    current.splice(tgtIndex, 0, moved);

    // reassign order sequentially
    const reindexed = current.map((t, i) => ({ ...t, order: i }));
    setItems(reindexed);
  };

  // small utility for table header
  const Th = ({ label, sortKey }: { label: string; sortKey?: SortKey }) => {
    const isActive = sort.mode === "column" && sort.key === sortKey;
    return (
      <th
        className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide ${
          sortKey ? "cursor-pointer select-none" : ""
        }`}
        onClick={sortKey ? () => toggleSort(sortKey) : undefined}
        title={sortKey ? `Sort by ${label}` : undefined}
      >
        <div className="inline-flex items-center gap-1">
          <span>{label}</span>
          {isActive && (
            <span className="text-gray-400">
              {sort.dir === "asc" ? "▲" : "▼"}
            </span>
          )}
        </div>
      </th>
    );
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold">Next.js (TS) Todo App</h1>
            <p className="text-sm text-gray-600">
              LocalStorage CRUD • Search • Sort • Pagination • Drag & Drop
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setItems([])}
              variant="ghost"
              title="Clear all"
            >
              Clear All
            </Button>
            {sort.mode === "manual" ? (
              <Badge>Manual order: drag rows to reorder</Badge>
            ) : (
              <Button
                onClick={switchToManual}
                title="Switch to manual (drag & drop) order"
              >
                Manual Order
              </Button>
            )}
          </div>
        </header>

        {/* Create / Edit Form */}
        <section className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-4 md:grid-cols-12 md:gap-4">
          <div className="md:col-span-3">
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Title
            </label>
            <Input
              placeholder="e.g. Ship v1"
              value={form.title || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") createOrUpdate();
              }}
            />
          </div>
          <div className="md:col-span-4">
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Description
            </label>
            <Input
              placeholder="Optional details"
              value={form.description || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Status
            </label>
            <Select
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value as Status }))
              }
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Priority
            </label>
            <Select
              value={form.priority}
              onChange={(e) =>
                setForm((f) => ({ ...f, priority: e.target.value as Priority }))
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </div>
          <div className="flex items-end gap-2 md:col-span-1">
            <Button
              onClick={createOrUpdate}
              variant="primary"
              className="w-full"
            >
              {editingId ? "Update" : "Add"}
            </Button>
          </div>
          {editingId && (
            <div className="md:col-span-12">
              <Button variant="ghost" onClick={resetForm}>
                Cancel editing
              </Button>
            </div>
          )}
        </section>

        {/* Toolbar */}
        <section className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full max-w-md items-center gap-2">
            <Input
              placeholder="Search title, description, status, priority..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Rows / page</label>
            <Select
              value={String(pageSize)}
              onChange={(e) => setPageSize(Number(e.target.value))}
            >
              <option>5</option>
              <option>10</option>
              <option>20</option>
            </Select>
          </div>
        </section>

        {/* Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <Th
                  label="Order"
                  sortKey={sort.mode === "manual" ? "order" : undefined}
                />
                <Th label="Title" sortKey="title" />
                <Th label="Status" sortKey="status" />
                <Th label="Priority" sortKey="priority" />
                <Th label="Created" sortKey="createdAt" />
                <Th label="Actions" />
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No items found.
                  </td>
                </tr>
              )}
              {pageItems.map((t) => (
                <tr
                  key={t.id}
                  draggable={sort.mode === "manual"}
                  onDragStart={onDragStart(t.id)}
                  onDragOver={onDragOverRow(t.id)}
                  onDrop={onDropRow(t.id)}
                  className={`border-t last:border-b hover:bg-gray-50 ${
                    sort.mode === "manual"
                      ? "cursor-grab active:cursor-grabbing"
                      : ""
                  }`}
                >
                  <td className="px-3 py-2 align-top text-xs text-gray-400">
                    {t.order}
                  </td>
                  <td className="px-3 py-2 align-top">
                    <div className="font-medium">{t.title}</div>
                    {t.description && (
                      <div className="text-xs text-gray-500">
                        {t.description}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Badge>{t.status}</Badge>
                  </td>
                  <td className="px-3 py-2 align-top">
                    <Badge>{t.priority}</Badge>
                  </td>
                  <td className="px-3 py-2 align-top text-gray-600">
                    {new Date(t.createdAt).toLocaleString()}
                  </td>
                  <td className="px-3 py-2 align-top">
                    <div className="flex gap-2">
                      <Button onClick={() => startEdit(t.id)} title="Edit">
                        Edit
                      </Button>
                      <Button
                        onClick={() => remove(t.id)}
                        variant="danger"
                        title="Delete"
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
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

        {/* Developer notes */}
        <section className="mt-6 text-xs text-gray-500">
          <p>
            Sorting: click column headers. To enable drag & drop ordering, click{" "}
            <span className="font-medium">Manual Order</span> then drag rows.
          </p>
          <p>
            Persistence: everything is saved to <code>localStorage</code> under
            key <code>{STORAGE_KEY}</code>.
          </p>
          <p>
            Swap to a real API by replacing the storage helpers with{" "}
            <code>fetch</code> calls in the action creators.
          </p>
        </section>
      </div>
    </main>
  );
};

export default Todo;
