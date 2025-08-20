import Badge from "./ui/Badge";
import Button from "./ui/Button";

const TodoTableRow = ({
  todo,
  sortMode,
  onDragStart,
  onDragOver,
  onDrop,
  onEdit,
  onDelete,
}: {
  todo: Todo;
  sortMode: SortState["mode"];
  onDragStart: (id: string) => (e: React.DragEvent) => void;
  onDragOver: (id: string) => (e: React.DragEvent) => void;
  onDrop: (id: string) => (e: React.DragEvent) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  return (
    <tr
      draggable={sortMode === "manual"}
      onDragStart={onDragStart(todo.id)}
      onDragOver={onDragOver(todo.id)}
      onDrop={onDrop(todo.id)}
      className={`border-t last:border-b hover:bg-gray-50 ${
        sortMode === "manual" ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      <td className="px-3 py-2 align-top text-xs text-gray-400">
        {todo.order}
      </td>
      <td className="px-3 py-2 align-top">
        <div className="font-medium">{todo.title}</div>
        {todo.description && (
          <div className="text-xs text-gray-500">{todo.description}</div>
        )}
      </td>
      <td className="px-3 py-2 align-top">
        <Badge>{todo.status}</Badge>
      </td>
      <td className="px-3 py-2 align-top">
        <Badge>{todo.priority}</Badge>
      </td>
      <td className="px-3 py-2 align-top text-gray-600">
        {new Date(todo.createdAt).toLocaleString()}
      </td>
      <td className="px-3 py-2 align-top">
        <div className="flex gap-2">
          <Button onClick={() => onEdit(todo.id)} title="Edit">
            Edit
          </Button>
          <Button
            onClick={() => onDelete(todo.id)}
            variant="danger"
            title="Delete"
          >
            Delete
          </Button>
        </div>
      </td>
    </tr>
  );
};

export default TodoTableRow;
