import type { ReactNode } from "react";

type DataTableColumn<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  emptyMessage: string;
  getRowKey: (row: T) => string;
};

export function DataTable<T>({
  columns,
  rows,
  emptyMessage,
  getRowKey,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-[#dbe5df] bg-white p-6 text-sm text-[#62716a] shadow-sm">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#dbe5df] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#dbe5df] text-left text-sm">
          <thead className="bg-[#f2f7f4] text-xs uppercase tracking-wide text-[#62716a]">
            <tr>
              {columns.map((column) => (
                <th
                  className={column.className ?? "px-4 py-3 font-semibold"}
                  key={column.header}
                  scope="col"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e7eee9]">
            {rows.map((row) => (
              <tr className="align-top" key={getRowKey(row)}>
                {columns.map((column) => (
                  <td
                    className={column.className ?? "px-4 py-4 text-[#17211d]"}
                    key={column.header}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
