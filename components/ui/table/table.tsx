"use client";
import type {
  TableProps,
  TableRowData,
  TableLayoutTypes,
  ReportProps,
} from "@/@types/tables.types";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  Fragment,
  RefObject,
  useState,
  useRef,
  useMemo,
  useEffect,
  SetStateAction,
  Dispatch,
} from "react";
import {
  Table,
  HeaderGroup,
  Header,
  ColumnDef,
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  type PaginationState,
  type SortingState,
  type VisibilityState,
  type RowSelectionState,
  type ColumnPinningState,
} from "@tanstack/react-table";
import { ChevronUp, ChevronDown, AlertCircle } from "lucide-react";
import { Input, Pagination } from "@heroui/react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";

import Checkbox from "@/components/ui/form/checkbox";
import { cn } from "@/utils/cn";
import ExpandInput from "@/components/ui/form/expand-input";
import { TableCellRenderer } from "@/components/ui/table/table-cell";
import {
  ColumnController,
  FilterController,
  ExportController,
  ColumnSettingController,
} from "@/components/ui/table/controller";
import { ClientLoader } from "@/components/loader/csr-loader";
import { fetchWithTiming } from "@/utils/api";
import { useDebounce } from "@/hooks/use-debounce";
import RowsPerPageSelector from "@/components/ui/table/page-size-selector";

const TableHeader = ({
  ref,
  table,
  state,
  action,
}: {
  ref: RefObject<HTMLTableElement | null>;
  table: Table<TableRowData>;
  state: {
    defaultColumnVisibility: Record<string, boolean>;
    searchTerm: string;
  };
  action: {
    setSearchTerm: Dispatch<SetStateAction<string>> | undefined;
    setPageSize: Dispatch<SetStateAction<PaginationState>> | undefined;
  };
}) => {
  const exportData = useMemo(() => {
    const selectedRows = table.getSelectedRowModel().rows;

    // 1. If there is selected data, use it
    if (selectedRows.length > 0) {
      return selectedRows.map((row) => row.original);
    }

    // 2. Otherwise, use all rows currently in the table
    return table.getFilteredRowModel().rows.map((row) => row.original);
  }, [table.getSelectedRowModel().rows, table.getFilteredRowModel().rows]);

  return (
    <div className="w-full flex justify-between mb-2">
      <RowsPerPageSelector onPageSizeChange={action.setPageSize} />
      <div className="flex gap-2">
        {/* Placeholder for your Filter Controller */}
        <FilterController />

        <ColumnController
          state={{ defaultColumnVisibility: state.defaultColumnVisibility }}
          table={table} // Pass the whole table instance, it's easier
        />

        {/* Your Export Controller logic */}
        <ExportController
          // Example: Map over the rows the table thinks are current
          record={exportData}
          target={ref}
        />

        <p className="border-zinc-300 border-r-2" />

        {/* Your Search Input */}
        <ExpandInput setValue={action.setSearchTerm} value={state.searchTerm} />
      </div>
    </div>
  );
};

export function TableView({
  columns = [],
  rows,
  config,
  meta,
  state,
  action,
  layout,
}: TableProps) {
  const defaultColumnVisibility: {
    [k: string]: boolean;
  } = Object.fromEntries(
    [...columns].map((col) => [col, !(config?.hidden ?? []).includes(col)]),
  );
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    defaultColumnVisibility,
  );

  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
    left: ["_selection"], // Column IDs to pin to the left
    right: [], // Column IDs to pin to the right
  });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columnDef = useMemo<ColumnDef<TableRowData>[]>(
    () =>
      ["_selection", ...columns].map((col) => {
        if (col === "_selection")
          return {
            id: "_selection",
            size: 40, // Tell TanStack this is 40px
            header: ({ table }) => (
              <Checkbox
                isIndeterminate={table.getIsSomeRowsSelected()}
                isSelected={table.getIsAllRowsSelected()}
                onChange={table.getToggleAllRowsSelectedHandler()}
              />
            ),
            cell: ({ row }) => (
              <Checkbox
                isSelected={row.getIsSelected()}
                onChange={row.getToggleSelectedHandler()}
              />
            ),
          };

        return {
          accessorKey: col,
          header: col,
        };
      }),
    [],
  );

  const parentRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLTableElement | null>(null);

  const table = useReactTable({
    data: rows.map((row) => {
      const newRow = Object.entries(row).map(([key, value]) => {
        return [key, typeof value === "object" ? JSON.stringify(value) : value];
      });

      return Object.fromEntries(newRow);
    }),
    columns: columnDef,
    meta: meta.pageCount,
    initialState: {
      columnVisibility: defaultColumnVisibility,
    },
    state: {
      // globalFilter,
      rowSelection,
      pagination: state.pagination,
      sorting: state.sorting,
      columnVisibility,
      columnPinning,
    },
    onRowSelectionChange: setRowSelection,
    // onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: action.onPaginationChange,
    onSortingChange: action.onSortingChange,
    onColumnPinningChange: setColumnPinning,
    manualPagination: true,
    manualSorting: true,
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row._uuid,
  });

  const jumpable = false;

  // 1. Create a helper component for the Header Cell
  const TableHeaderCell = ({
    // headerGroup,
    header,
    table,
    tableRef,
  }: {
    headerGroup: HeaderGroup<unknown>;
    header: Header<unknown, unknown>;
    table: Table<unknown>;
    tableRef: RefObject<HTMLTableElement | null>;
    cnIdx: number;
  }) => {
    const { column } = header;
    const isPinned = column.getIsPinned();
    const thRef = useRef<HTMLTableCellElement>(null);
    const pinningSize =
      columnPinning.left?.length! + columnPinning.right?.length!;
    const isLastLeftPinned =
      isPinned === "left" && column.getIsLastColumn("left");
    const isFirstRightPinned =
      isPinned === "right" && column.getIsFirstColumn("right");

    // Sync the ACTUAL browser width back to TanStack
    useEffect(() => {
      if (thRef.current) {
        const actualWidth = thRef.current.offsetWidth;

        // Only update if it's different to prevent infinite re-renders
        if (column.getSize() !== actualWidth) {
          column.getSize = () => actualWidth;
          // Force a re-render of the table to update pinning offsets
          table.setColumnSizing((prev: any) => ({
            ...prev,
            [column.id]: actualWidth,
          }));
        }
      }
    }, [table]);

    const pinningStyles: React.CSSProperties = {
      left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
      right: isPinned === "right" ? `${column.getAfter("right")}px` : undefined,
      position: isPinned ? "sticky" : "relative",
      // Selection column usually needs highest z-index
      zIndex: isPinned ? (header.id === "_selection" ? 55 : 51) : 10,
    };

    return (
      <th
        ref={thRef}
        className={cn(
          "dyntable sortable hover:bg-zinc-300 dark:hover:bg-zinc-600",
          "bg-zinc-200 dark:bg-zinc-700 border-zinc-300 dark:border-zinc-800",
          // "whitespace-nowrap",// whitespace-nowrap is key for dynamic widths
          !isPinned && "border-r-2 shadow-sm",
          isPinned && "z-55",
          isPinned === "left" &&
            pinningSize > 1 &&
            !(isLastLeftPinned || isFirstRightPinned) &&
            "border-r-1",
          isPinned === "right" &&
            pinningSize > 1 &&
            !(isLastLeftPinned || isFirstRightPinned) &&
            "border-l-1",
          isLastLeftPinned && "shadow-r-sm",
          isFirstRightPinned && "shadow-l-sm",
        )}
        scope="col"
        style={pinningStyles}
      >
        <div
          className={cn(
            "w-full cursor-default th-filter flex justify-between pr-1 py-1.5",
            header.id !== "_selection" && "py-2.5",
          )}
          // Click handler for sorting
          // onClick={header.column.getToggleSortingHandler()}
        >
          <div
            className={cn(
              header.id !== "_selection" && "ml-2",
              "flex items-center justify-between w-full gap-10",
            )}
          >
            <div className="flex items-center gap-2">
              {/* Sorting Icons */}
              <div className="flex flex-col ml-1">
                {header.column.getCanSort() && (
                  <div className="flex flex-col -space-y-1">
                    <ChevronUp
                      className={cn(
                        "transition-colors",
                        header.column.getIsSorted() === "asc"
                          ? "text-cyan-600"
                          : "text-zinc-400/60",
                      )}
                      size={12}
                      strokeWidth={3}
                    />
                    <ChevronDown
                      className={cn(
                        "transition-colors",
                        header.column.getIsSorted() === "desc"
                          ? "text-cyan-600"
                          : "text-zinc-400/60",
                      )}
                      size={12}
                      strokeWidth={3}
                    />
                  </div>
                )}
              </div>
              {/* Column Label */}
              <span className="text-xs uppercase font-bold">
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
              </span>
            </div>

            {header.id !== "_selection" && (
              <ColumnSettingController
                column={header.column}
                size="XS"
                target={tableRef}
              />
            )}
          </div>
        </div>
      </th>
    );
  };

  const [jumpPage, setJumpPage] = useState<string>(
    String(state.pagination.pageIndex),
  );
  const debouncedJumpPage = useDebounce(jumpPage, 400);

  useEffect(() => {
    const pageNum = parseInt(debouncedJumpPage);

    if (
      action.onPaginationChange &&
      !isNaN(pageNum) &&
      pageNum > 0 &&
      pageNum <= meta.pageCount
    ) {
      action.onPaginationChange((prev) => ({ ...prev, pageIndex: pageNum }));
    }
  }, [debouncedJumpPage]);

  return (
    <div className="px-6 rounded-lg">
      <div className="py-2.5">
        <TableHeader
          ref={tableRef}
          action={{
            setSearchTerm: action.onSearchChange,
            setPageSize: action.onPaginationChange,
          }}
          state={{
            searchTerm: state.searchTerm,
            defaultColumnVisibility,
          }}
          table={table}
        />
      </div>
      <div
        ref={parentRef}
        className={cn(
          "relative",
          "flex flex-col h-[78vh] max-h-[78vh]",
          "custom-scrollbar overflow-auto rounded-md border border-zinc-200 dark:border-zinc-800 shadow-sm",
          "max-w-screen",
        )}
      >
        {state.isFetching ? (
          <div className="h-[70vh] w-full flex items-center justify-center">
            <ClientLoader />
          </div>
        ) : (
          <table
            ref={tableRef} // with border-separate
            className="border-separate border-spacing-0 w-full min-h-full flex-1 table-auto min-w-max text-left rtl:text-right text-zinc-600 rounded-lg"
          >
            {table.getFilteredRowModel().rows.length > 0 &&
              layout === "horizontal" && (
                <thead className="text-zinc-700 bg-zinc-200 dark:bg-zinc-700 dark:text-white sticky top-0 z-55">
                  {table.getVisibleLeafColumns().length > 0 && (
                    <tr>
                      {table.getHeaderGroups().map((headerGroup) => (
                        <Fragment key={headerGroup.id}>
                          {headerGroup.headers.map((header, cnIdx: number) => (
                            <TableHeaderCell
                              key={header.id}
                              cnIdx={cnIdx}
                              header={header}
                              headerGroup={headerGroup}
                              table={table}
                              tableRef={tableRef}
                            />
                          ))}
                        </Fragment>
                      ))}
                    </tr>
                  )}
                  {table.getVisibleLeafColumns().length === 0 && (
                    <tr>
                      <th
                        key={`thead-checker-[-1]`}
                        className={`dyntable sortable hover:bg-zinc-300/60 dark:hover:bg-zinc-600 py-2 text-center`}
                        scope="col"
                      >
                        No Column Displayed
                      </th>
                    </tr>
                  )}
                </thead>
              )}
            <tbody>
              {layout === "horizontal" &&
                table.getFilteredRowModel().rows.map((row) => {
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        "hover:cursor-pointer border-b transition-colors",
                        row.getIsSelected()
                          ? "bg-blue-50/50 dark:bg-blue-900/20"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
                      )}
                      onClick={(e) => {
                        // Only proceed if Shift is held
                        if (e.shiftKey) {
                          // Direct toggle call
                          row.toggleSelected(!row.getIsSelected());
                        }
                      }}
                    >
                      {/* 2. Render Data Cells */}
                      {row.getVisibleCells().map((cell) => {
                        const { column } = cell;
                        const isPinned = column.getIsPinned();
                        const isLastLeftPinned =
                          isPinned === "left" && column.getIsLastColumn("left");
                        const isFirstRightPinned =
                          isPinned === "right" &&
                          column.getIsFirstColumn("right");

                        return (
                          <TableCellRenderer
                            key={cell.id}
                            cell={cell}
                            colname={column.id}
                            config={config} // from your old version
                            isFirstRightPinned={isFirstRightPinned}
                            isLastLeftPinned={isLastLeftPinned}
                            isPinned={isPinned}
                            row={row}
                          />
                        );
                      })}
                    </tr>
                  );
                })}

              {layout === "vertical" &&
                table.getHeaderGroups().map((headerGroup) => (
                  <Fragment key={headerGroup.id}>
                    {headerGroup.headers.map((header, cnIdx: number) => (
                      <tr
                        key={header.id}
                        className={cn(
                          "hover:cursor-pointer border-b transition-colors",
                          // row.getIsSelected()
                          //   ? "bg-blue-50/50 dark:bg-blue-900/20"
                          //   : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
                        )}
                        onClick={(e) => {
                          // Only proceed if Shift is held
                          if (e.shiftKey) {
                            // Direct toggle call
                            // row.toggleSelected(!row.getIsSelected());
                          }
                        }}
                      >
                        <TableHeaderCell
                          key={header.id}
                          cnIdx={cnIdx}
                          header={header}
                          headerGroup={headerGroup}
                          table={table}
                          tableRef={tableRef}
                        />
                      </tr>
                    ))}
                  </Fragment>
                ))}

              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td
                    className="py-10 text-center text-zinc-500"
                    colSpan={
                      table.getVisibleLeafColumns().length +
                      (state.selectable ? 1 : 0)
                    }
                  >
                    No results found for &quot;{state.searchTerm}&quot;
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      <div className="flex justify-between my-2">
        <p className="font-medium flex items-center gap-2 text-tiny">
          <span className="text-zinc-400">COL:</span>{" "}
          {(table.getVisibleLeafColumns().length || 1) - 1} of &nbsp;
          {table.getAllColumns().length - 1} &nbsp;|
          <span className="text-zinc-400">ROW:</span> {meta.filtered} of &nbsp;
          {meta.total} &nbsp;|{/* Added Selection Count */}
          <span className="text-blue-600 ml-2">
            SELECTED: {table.getSelectedRowModel().rows.length}
          </span>
          {/* Optional: Quick Clear Button */}
          {table.getSelectedRowModel().rows.length > 0 && (
            <button
              className="hover:cursor-pointer text-[10px] bg-red-600/20  dark:bg-red-700/50 px-1.5 py-0.5 rounded text-red-600 dark:text-red-500 !transition-colors hover:scale-110"
              onClick={() => table.resetRowSelection()}
            >
              Clear
            </button>
          )}
          {/* The Enterprise "Jump to Page" Logic */}
          {jumpable && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                Go to
              </span>
              <Input
                className="w-12"
                classNames={{
                  inputWrapper: [
                    "h-10 border-2 border-zinc-200 dark:border-zinc-800",
                    "group-data-[focus=true]:border-emerald-500",
                    "!transition-all !duration-500",
                  ],
                }}
                placeholder={jumpPage}
                size="sm"
                type="number"
                value={jumpPage}
                onValueChange={(val) => {
                  setJumpPage(val);
                }}
              />
              <span className="text-xs font-bold text-zinc-400 uppercase">
                of {meta.pageCount}
              </span>
            </div>
          )}
        </p>
        <Pagination
          loop
          showControls
          showShadow
          boundaries={1} // Keeps it clean for 10,000 pages
          classNames={{
            wrapper: "gap-2",
            cursor: [
              "bg-gradient-to-br from-lime-500 dark:from-emerald-400 to-cyan-600 dark:to-indigo-700",
              "text-white font-bold border-2 border-white/50 shadow-md",
              "shadow-[0_0_15px_rgba(163,230,53,0.5)] min-w-[3rem]",
              "!transition-all !duration-200",
            ].join(" "),
            item: [
              "hover:cursor-pointer bg-white/20 backdrop-blur-md border-2 border-white dark:border-zinc-800",
              "text-zinc-600 dark:text-zinc-400 min-w-[3rem]", // Fixed width for 5-digit numbers
              "!transition-all !duration-200",
            ].join(" "),
            prev: "hover:cursor-pointer border-2 border-white/50 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 !transition-all !duration-500",
            next: "hover:cursor-pointer border-2 border-white/50 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 !transition-all !duration-500",
          }}
          page={state.pagination.pageIndex}
          radius="lg"
          siblings={1}
          total={meta.pageCount}
          onChange={(page) => {
            setJumpPage(String(page));
          }}
        />
      </div>
    </div>
  );
}

// --- MAIN PAGE ---
export default function TableContainer({
  endpoint,
  layout = "horizontal",
}: {
  endpoint: string;
  layout?: TableLayoutTypes;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  /**
   * Updates multiple URL parameters at once and performs a single navigation.
   * Pass null or undefined as a value to remove a parameter from the URL.
   */
  const updateParams = (
    updates: Record<string, string | number | null | undefined>,
  ) => {
    console.log("Batch updating params:", updates);
    try {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, value.toString());
        }
      });

      // Inside updateParams
      if (updates.query || updates.sortBy) {
        params.set("page", "1");
      }

      // Perform a single navigation with the final string
      router.push(`${pathname}?${params.toString()}`);
    } catch (error) {
      console.error("Failed to update URL parameters:", error);
    }
  };

  const [searchTerm, setSearchTerm] = useState<string>(
    searchParams.get("query") || "",
  );
  const debouncedFilter = useDebounce<string>(searchTerm, 600);
  const [reportData, setReportData] = useState<ReportProps | null>(null);
  const [pageCount, setPageCount] = useState(0);

  // Sync these with TanStack
  const [sorting, setSorting] = useState<SortingState>([
    {
      id: searchParams.get("sortBy") || "",
      desc: (searchParams.get("sort") || "asc") === "desc",
    },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: Number(searchParams.get("page")) || 1,
    pageSize: Number(searchParams.get("pageSize")) || 10,
  });
  const [layoutState, setLayoutState] = useState<TableLayoutTypes>(layout);

  const isSelect = true;

  const fetchReport = async (query: string = "") => {
    if (!endpoint) return null;

    const sortBy = sorting[0]?.id || "";
    const sortOrder = sorting[0]?.desc;
    const page = pagination.pageIndex;
    const pageSize = pagination.pageSize;

    const url = new URL(endpoint, window.location.origin);

    url.searchParams.set("sortBy", sortBy);
    url.searchParams.set("order", sortOrder ? "desc" : "asc");
    url.searchParams.set("page", page.toString());
    url.searchParams.set("pageSize", pageSize.toString());
    if (query) url.searchParams.set("query", encodeURIComponent(query));

    // ONLY FETCH. DO NOT updateParams here.
    const result = await fetchWithTiming(url.toString(), {});

    if (result.success) {
      const responseReportData = result.data.report;

      setPageCount(responseReportData.pagination.pageCount);
      const finalResult = {
        rows: responseReportData.rows,
        columns: responseReportData.columns,
        config: responseReportData.config,
        layout: responseReportData.mode,
        meta: {
          total: responseReportData.pagination.totalCount,
          filtered: responseReportData.pagination.filtered,
          pageCount: responseReportData.pagination.pageCount,
        },
      };

      setReportData(finalResult);

      return finalResult;
    }
    setPageCount(0);

    return null;
  };

  // TanStack Query Logic
  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: [layoutState, debouncedFilter, sorting, pagination],
    queryFn: () => {
      setLayoutState(layout);

      return fetchReport(debouncedFilter);
    },
    enabled: true,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 10, // Cache for 10 minutes
    gcTime: 0,
  });

  // TRIGGER: When filter or sorting changes, reset page to 1
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 1 }));
  }, [debouncedFilter, sorting]);

  useEffect(() => {
    // This is the SINGLE PLACE the URL is updated
    updateParams({
      query: debouncedFilter,
      sort: sorting[0]?.desc ? "desc" : "asc",
      sortBy: sorting[0]?.id || "",
      page: pagination.pageIndex.toString(),
      pageSize: pagination.pageSize.toString(),
    });
  }, [debouncedFilter, sorting, pagination]); // Watch all table states

  return (
    <>
      <AnimatePresence mode="popLayout">
        {layoutState === "vertical" && (
          <motion.div
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 p-2 m-6 text-amber-500 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-900"
            initial={{ opacity: 0 }}
          >
            <AlertCircle size={20} />
            <span>
              Notice: This mode is not stable with scrolling on X-Axis
            </span>
          </motion.div>
        )}
        {isError && (
          <motion.div
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 p-2 m-6 text-red-500 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900"
            initial={{ opacity: 0 }}
          >
            <AlertCircle size={20} />
            <span>Error connecting to database logic.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && !isError && (
        <div className="h-[70vh] w-full flex items-center justify-center">
          <ClientLoader />
        </div>
      )}
      {data && data.columns.length > 0 && !isError && (
        <TableView
          action={{
            onPaginationChange: setPagination,
            onSortingChange: setSorting,
            onSearchChange: setSearchTerm,
          }}
          columns={reportData?.columns}
          config={reportData?.config}
          layout={layoutState}
          meta={{
            total: reportData?.meta.total || 0,
            filtered: reportData?.meta.filtered || 0,
            pageCount: pageCount,
          }}
          rows={reportData?.rows || []}
          state={{
            pagination: pagination,
            sorting: sorting,
            searchTerm: searchTerm,
            isFetching: isFetching || isLoading,
            selectable: isSelect,
          }}
        />
      )}
    </>
  );
}
