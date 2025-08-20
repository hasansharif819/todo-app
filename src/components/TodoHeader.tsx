import { SortState } from "./TodoApp";
import Badge from "./ui/Badge";
import Button from "./ui/Button";

const TodoHeader = ({
  sortMode,
  onClearAll,
  onSwitchToManual,
}: {
  sortMode: SortState["mode"];
  onClearAll: () => void;
  onSwitchToManual: () => void;
}) => {
  return (
    <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-bold">Todo App</h1>
        <p className="text-sm text-gray-600">
          LocalStorage CRUD • Search • Sort • Pagination • Drag & Drop
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={onClearAll} variant="ghost" title="Clear all">
          Clear All
        </Button>
        {sortMode === "manual" ? (
          <Badge>Manual order: drag rows to reorder</Badge>
        ) : (
          <Button
            onClick={onSwitchToManual}
            title="Switch to manual (drag & drop) order"
          >
            Manual Order
          </Button>
        )}
      </div>
    </header>
  );
};

export default TodoHeader;
