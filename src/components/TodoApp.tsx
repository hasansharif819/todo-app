/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuid } from "uuid";
import TodoHeader from "./TodoHeader";
import TodoForm from "./TodoForm";
import TodoToolbar from "./Toolbar";
import TodoTable from "./TodoTable";

// --- Types
export type Status = "todo" | "in-progress" | "done";
export type Priority = "low" | "medium" | "high";

export type Todo = {
  id: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  createdAt: number;
  order: number;
};

// --- Storage Helpers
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
      order: 1,
    },
    {
      id: uuid(),
      title: "Design Todo schema",
      description: "Define fields and types",
      status: "in-progress",
      priority: "high",
      createdAt: now - 1000 * 60 * 60 * 24 * 2,
      order: 2,
    },
    {
      id: uuid(),
      title: "Build CRUD UI",
      description: "Form + table with actions",
      status: "todo",
      priority: "high",
      createdAt: now - 1000 * 60 * 60 * 24 * 1,
      order: 3,
    },
    {
      id: uuid(),
      title: "Add search, sort, pagination",
      description: "Make it snappy",
      status: "todo",
      priority: "medium",
      createdAt: now - 1000 * 60 * 30,
      order: 4,
    },
  ];
  saveToStorage(seeded);
  return seeded;
};

// --- Sort Logic
type SortKey = keyof Pick<
  Todo,
  "title" | "status" | "priority" | "createdAt" | "order"
>;
export type SortDir = "asc" | "desc";
export type SortState = {
  key: SortKey;
  dir: SortDir;
  mode: "column" | "manual";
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

const TodoApp = () => {
  const [items, setItems] = useState<Todo[]>([]);
  const [sort, setSort] = useState<SortState>(defaultSort);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [form, setForm] = useState<Partial<Todo>>({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const dragSrcId = useRef<string | null>(null);

  useEffect(() => {
    setItems(ensureSeeded());
  }, []);

  useEffect(() => {
    saveToStorage(items);
  }, [items]);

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
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      const cmp = compare(av, bv);
      return dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sort]);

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
      const maxOrder = items.reduce((m, t) => Math.max(m, t.order), 0);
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
    setForm({ title: "", description: "", status: "todo", priority: "medium" });
    setEditingId(null);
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

  const onDragStart = (id: string) => (e: React.DragEvent) => {
    if (sort.mode !== "manual") return e.preventDefault();
    dragSrcId.current = id;
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOverRow = (id: string) => (e: React.DragEvent) => {
    if (sort.mode !== "manual") return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDropRow = (targetId: string) => (e: React.DragEvent) => {
    if (sort.mode !== "manual") return;
    e.preventDefault();
    const srcId = dragSrcId.current;
    dragSrcId.current = null;
    if (!srcId || srcId === targetId) return;

    const current = [...items].sort((a, b) => a.order - b.order);
    const srcIndex = current.findIndex((t) => t.id === srcId);
    const tgtIndex = current.findIndex((t) => t.id === targetId);
    if (srcIndex < 0 || tgtIndex < 0) return;

    const [moved] = current.splice(srcIndex, 1);
    current.splice(tgtIndex, 0, moved);
    const reindexed = current.map((t, i) => ({ ...t, order: i + 1 }));
    setItems(reindexed);
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <TodoHeader
          sortMode={sort.mode}
          onClearAll={() => setItems([])}
          onSwitchToManual={switchToManual}
        />
        <TodoForm
          form={form}
          setForm={setForm}
          editingId={editingId}
          setEditingId={setEditingId}
          onSubmit={createOrUpdate}
        />
        <TodoToolbar
          query={query}
          setQuery={setQuery}
          pageSize={pageSize}
          setPageSize={setPageSize}
          setPage={setPage}
        />
        <TodoTable
          items={sorted}
          sort={sort}
          toggleSort={toggleSort}
          page={page}
          pageSize={pageSize}
          setPage={setPage}
          onDragStart={onDragStart}
          onDragOver={onDragOverRow}
          onDrop={onDropRow}
          onEdit={startEdit}
          onDelete={remove}
        />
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

export default TodoApp;
