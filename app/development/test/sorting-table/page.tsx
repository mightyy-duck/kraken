"use client";

import {
  ColumnDef,
  useReactTable,
  getCoreRowModel,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { ReactNode, useState, useEffect, useMemo } from "react";

import { fetchWithTiming } from "@/utils/api";
import CSRLoader from "@/components/loader/csr-loader";

type User = {
  id: string;
  name: string;
  email: string;
};

// --- TABLE COMPONENT ---
function UserTable({
  data,
  pageCount,
  pagination,
  setPagination,
  sorting,
  setSorting,
}: {
  data: User[];
  pageCount: number;
  pagination: PaginationState;
  setPagination: any;
  sorting: SortingState;
  setSorting: any;
}) {
  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "email", header: "Email" },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    pageCount,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    manualPagination: true,
    manualSorting: true,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="w-full">
      <table className="w-full text-left border-collapse">
        <thead className="bg-zinc-50 dark:bg-zinc-800/50">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th
                  key={header.id}
                  className="p-4 cursor-pointer hover:text-blue-500 transition-colors"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {header.column.columnDef.header as ReactNode}
                  {header.column.getIsSorted() === "desc" ? " 🔽" : " 🔼"}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="border-t border-zinc-200 dark:border-zinc-800"
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="p-4 text-sm">
                  {cell.getValue() as ReactNode}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* PAGINATION UI */}
      <div className="flex items-center justify-between p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="flex gap-2">
          <button
            className="px-4 py-2 text-xs font-medium bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-md disabled:opacity-50"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </button>
          <button
            className="px-4 py-2 text-xs font-medium bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-md disabled:opacity-50"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </button>
        </div>
        <div className="text-xs text-zinc-500">
          Page {pagination.pageIndex + 1} of {pageCount}
        </div>
      </div>
    </div>
  );
}

// --- MAIN PAGE ---
export default function Page() {
  const [data, setData] = useState<User[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync these with TanStack
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });

  const fetchUsers = async () => {
    setLoading(true);
    const sortField = sorting[0]?.id || "name";
    const sortOrder = sorting[0]?.desc ? "desc" : "asc";

    const url = `/api/test/user?page=${pagination.pageIndex + 1}&pageSize=${pagination.pageSize}&sortBy=${sortField}&order=${sortOrder}`;

    const result = await fetchWithTiming(url, {});

    if (result.success) {
      setData(result.data.data);
      setPageCount(Math.ceil(result.data.total / pagination.pageSize));
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [pagination.pageIndex, pagination.pageSize, sorting]);

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-screen bg-zinc-100 dark:bg-zinc-950">
      <CSRLoader isLoading={isLoading} />
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
        {!error ? (
          <UserTable
            data={data}
            pageCount={pageCount}
            pagination={pagination}
            setPagination={setPagination}
            setSorting={setSorting}
            sorting={sorting}
          />
        ) : (
          <div className="p-10 text-center text-red-500">{error}</div>
        )}
      </div>
    </div>
  );
}
