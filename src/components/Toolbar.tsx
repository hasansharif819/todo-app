import Input from "./ui/Input";
import Select from "./ui/Select";

const TodoToolbar = ({
  query,
  setQuery,
  pageSize,
  setPageSize,
  setPage,
}: {
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  pageSize: number;
  setPageSize: React.Dispatch<React.SetStateAction<number>>;
  setPage: React.Dispatch<React.SetStateAction<number>>;
}) => {
  return (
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
  );
};

export default TodoToolbar;
