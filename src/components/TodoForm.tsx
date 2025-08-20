import { Priority, Status, Todo } from "./TodoApp";
import Button from "./ui/Button";
import Input from "./ui/Input";
import Select from "./ui/Select";

const TodoForm = ({
  form,
  setForm,
  editingId,
  setEditingId,
  onSubmit,
}: {
  form: Partial<Todo>;
  setForm: React.Dispatch<React.SetStateAction<Partial<Todo>>>;
  editingId: string | null;
  setEditingId: React.Dispatch<React.SetStateAction<string | null>>;
  onSubmit: () => void;
}) => {
  const resetForm = () => {
    setForm({ title: "", description: "", status: "todo", priority: "medium" });
    setEditingId(null);
  };

  return (
    <section className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-4 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-3">
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Title
        </label>
        <Input
          placeholder="e.g. Ship v1"
          value={form.title || ""}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSubmit();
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
        <Button onClick={onSubmit} variant="primary" className="w-full">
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
  );
};

export default TodoForm;
