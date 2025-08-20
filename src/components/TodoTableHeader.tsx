const TodoTableHeader = ({
  sort,
  toggleSort,
}: {
  sort: SortState;
  toggleSort: (key: SortKey) => void;
}) => {
  const Th = ({ label, sortKey }: { label: string; sortKey?: SortKey }) => (
    <th
      className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide ${
        sortKey ? "cursor-pointer select-none" : ""
      }`}
      onClick={sortKey ? () => toggleSort(sortKey) : undefined}
      title={sortKey ? `Sort by ${label}` : undefined}
    >
      <div className="inline-flex items-center gap-1">
        <span>{label}</span>
        {sort.mode === "column" && sort.key === sortKey && (
          <span className="text-gray-400">
            {sort.dir === "asc" ? "▲" : "▼"}
          </span>
        )}
      </div>
    </th>
  );

  return (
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
  );
};

export default TodoTableHeader;
