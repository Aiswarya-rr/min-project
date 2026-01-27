"use client";

import { Button } from "@/components/ui/button";

interface Column {
  key: string;
  label: string;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  onEdit: (row: any) => void;
  onDelete: (id: string) => void;
}

export function DataTable({
  columns,
  data,
  onEdit,
  onDelete,
}: DataTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border">
      <table className="w-full table-fixed border-collapse">
        {/* HEADER */}
        <thead className="bg-gray-100">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-3 py-2 text-left text-sm font-semibold border-b"
              >
                {col.label}
              </th>
            ))}
            <th className="px-3 py-2 text-left text-sm font-semibold border-b">
              Actions
            </th>
          </tr>
        </thead>

        {/* BODY */}
        <tbody>
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length + 1}
                className="text-center py-6 text-gray-500"
              >
                No records found
              </td>
            </tr>
          )}

          {data.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50">
              {columns.map((col) => {
                const value = row[col.key];

                return (
                  <td
                    key={col.key}
                    title={String(value)}
                    className="px-3 py-2 text-sm border-b
                               max-w-[220px] truncate break-all"
                  >
                    {typeof value === "string"
                      ? value.length > 30
                        ? value.slice(0, 30) + "..."
                        : value
                      : value}
                  </td>
                );
              })}

              {/* ACTIONS */}
              <td className="px-3 py-2 border-b">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEdit(row)}
                  >
                    Edit
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => onDelete(row.id)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
