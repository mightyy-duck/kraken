"use client";

import type { CellData } from "@/@types/tables.types";

import React, { useMemo, useState } from "react";
import { cn } from "@heroui/react"; // Assuming @heroui/react exports cn, otherwise use your utils

import { SubTableSettingPanel } from "@/components/ui/table/controller";

// --- Types ---

type MaxDepth = number | null;

interface SubTableProps {
  data: CellData;
  className?: string;
  depth?: number;
  maxDepth?: MaxDepth;
}

interface SingleObjectViewProps {
  entries: [string, CellData][];
  layout: TableLayout;
  className?: string;
  depth: number;
  maxDepth?: MaxDepth;
}

interface CellRendererProps {
  content: CellData;
  depth: number;
  maxDepth?: MaxDepth;
}

interface SimpleArrayViewProps {
  items: CellData[];
  layout: TableLayout;
  className?: string;
  depth: number;
  maxDepth?: number | null;
}

type TableLayout = "horizontal" | "vertical";

// const SWITCH_LEVEL_COLOR = [
//   "bg-cyan-600",
//   "bg-emerald-600",
//   "bg-lime-600",
//   "bg-amber-600",
//   "bg-rose-600",
//   "bg-indigo-600",
// ];

// --- Sub-Components (Presentation) ---

// Component for rendering cell content recursively
const CellRenderer = ({ content, depth, maxDepth }: CellRendererProps) => {
  // Handle null/undefined - render nothing (null) as requested
  if (content === null || content === undefined) return null;

  if (typeof content === "boolean") {
    return (
      <span
        className={cn(
          "font-mono font-medium",
          content ? "text-green-600" : "text-red-600",
        )}
      >
        {content ? "True" : "False"}
      </span>
    );
  }

  if (React.isValidElement(content)) return content;

  if (typeof content === "object") {
    // If we have depth remaining, render a nested table
    if (!maxDepth || (depth > 0 && maxDepth > depth)) {
      return (
        <div
          className={cn(
            "min-w-[200px] my-1 rounded",
            // depth<2 && "border border-zinc-100 dark:border-zinc-800"
          )}
        >
          <SubTable data={content} depth={depth + 1} maxDepth={maxDepth} />
        </div>
      );
    }

    // Fallback: render as stringified JSON
    return (
      <span
        className="text-zinc-500 font-mono text-xs max-w-[800px] block"
        // title={JSON.stringify(content)}
      >
        {/* Fallback: content-obj {JSON.stringify(maxDepth)} */}
        {JSON.stringify(content, null, 2)}
      </span>
    );
  }

  return (
    <span
      className="text-zinc-500 font-mono text-xs max-w-[800px] block"
      title={String(content)}
    >
      {/* Fallback: content-def  */}
      {String(content)}
    </span>
  );
};

/**
 * Renders a single Key-Value object.
 */
const SingleObjectView = ({
  entries,
  layout,
  className,
  depth,
  maxDepth,
}: SingleObjectViewProps) => {
  if (layout === "horizontal") {
    // Keys as headers, Values as a single row
    return (
      <div className="overflow-x-auto">
        <table
          className={cn("w-full text-xs text-left border-collapse", className)}
        >
          <thead>
            <tr className="bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700">
              {entries.map(([key]) => (
                <th
                  key={key}
                  className="p-4 font-semibold whitespace-nowrap text-zinc-600 dark:text-zinc-300 border-r border-zinc-200"
                >
                  {key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700 bg-white dark:bg-zinc-900">
            <tr>
              {entries.map(([key, value]) => (
                <td
                  key={key}
                  className={cn(
                    "p-4 text-zinc-700 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700 last:border-0",
                    !(value === "null" || !value) ? "align-top" : "text-center",
                  )}
                >
                  {/* {typeof(value)!=="object"} */}
                  <CellRenderer
                    content={value}
                    depth={depth}
                    maxDepth={maxDepth}
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  // Vertical View: Standard Key-Value list
  return (
    <table
      className={cn(
        "w-full text-xs text-left border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden",
        className,
      )}
    >
      <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700 bg-white dark:bg-zinc-900">
        {entries.map(([key, value]) => (
          <tr
            key={key}
            className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
          >
            <th className="text-center w-1/3 p-2 font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700">
              {key}
            </th>
            <td className="p-2 text-zinc-700 dark:text-zinc-300 break-all align-top">
              <CellRenderer content={value} depth={depth} maxDepth={maxDepth} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

/**
 * Renders a simple primitive array (e.g. ["Apple", "Banana"]).
 */
const SimpleArrayView = ({
  items,
  layout,
  className,
  depth,
  maxDepth,
}: SimpleArrayViewProps) => {
  if (layout === "horizontal") {
    return (
      <table
        className={cn(
          "w-full text-xs text-left border border-zinc-200 dark:border-zinc-700",
          className,
        )}
      >
        <thead>
          <tr className="bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700">
            <th className="p-2 w-16 text-center font-semibold text-zinc-600 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700">
              #
            </th>
            <th className="p-2 font-semibold text-zinc-600 dark:text-zinc-300">
              Value
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700 bg-white dark:bg-zinc-900">
          {items.map((item, idx) => (
            <tr
              key={idx}
              className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            >
              <td className="p-2 text-center text-zinc-500 border-r border-zinc-200 dark:border-zinc-700">
                {idx}
              </td>
              <td className="p-2 text-zinc-700 dark:text-zinc-300 align-top">
                <CellRenderer
                  content={item}
                  depth={depth}
                  maxDepth={maxDepth}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  // Vertical (Transposed): Index row, Value row
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          "w-full text-xs text-left border border-zinc-200 dark:border-zinc-700",
          className,
        )}
      >
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
          <tr className="bg-zinc-100 dark:bg-zinc-800">
            <th className="p-2 text-center font-semibold text-zinc-600 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700 w-20 align-top">
              #
            </th>
            {items.map((_, idx) => (
              <th
                key={idx}
                className="p-2 text-center text-zinc-500 font-medium border-r border-zinc-200 dark:border-zinc-700 last:border-0 min-w-[40px]"
              >
                {idx + 1}
              </th>
            ))}
          </tr>
          <tr className="bg-white dark:bg-zinc-900">
            <th className="p-2 text-center font-semibold text-zinc-600 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700">
              Value
            </th>
            {items.map((item, idx) => (
              <td
                key={idx}
                className="p-2 text-center text-zinc-700 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700 last:border-0 align-top"
              >
                <CellRenderer
                  content={item}
                  depth={depth}
                  maxDepth={maxDepth}
                />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

// --- Main Component ---

export function SubTable({
  data,
  className,
  depth = 1,
  maxDepth,
}: SubTableProps) {
  const [layout, setLayout] = useState<TableLayout>("horizontal");
  const [currentDepth, setCurrentDepth] = useState<number>(0);
  const [includeNestedExport, setIncludeNestedExport] =
    useState<boolean>(false);

  // 1. Data Analysis (Memoized)
  const tableData = useMemo(() => {
    // Case 1: Array
    if (Array.isArray(data)) {
      if (data.length === 0) return { type: "empty" as const };

      return {
        type: "simpleArray" as const,
        rows: data,
      };
    }

    // Case 2: Single Object
    if (typeof data === "object" && data !== null) {
      return {
        type: "singleObject" as const,
        entries: Object.entries(data),
      };
    }

    if (data && typeof data === "string") {
      return {
        type: "singleObject" as const,
        entries: Object.entries({ "string-value": data }),
      };
    }

    return { type: "empty" as const };
  }, [data]);

  // 2. Control UI
  if (tableData.type === "empty") {
    return (
      <div
        className={cn(
          "p-4 text-xs text-center text-zinc-400 italic bg-zinc-50 dark:bg-zinc-900 rounded border border-zinc-100 dark:border-zinc-800",
          className,
        )}
      >
        No data available
      </div>
    );
  }

  return (
    <div className={cn("w-full flex flex-col gap-1", className)}>
      <div className="flex items-center justify-between p-2 gap-10">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          {tableData.type.replace(/([A-Z])/g, " $1").trim()} depth: {depth}
        </span>
        {depth < 2 && (
          <SubTableSettingPanel
            depth={currentDepth}
            layout={layout}
            maxDepth={maxDepth}
            nestedExport={includeNestedExport}
            updateCurrentDepthAction={setCurrentDepth}
            updateNestedExportAction={() => {
              setIncludeNestedExport((prev) => !prev);
            }}
            onSelectionChange={(value: boolean) => {
              setLayout(value ? "vertical" : "horizontal");
            }}
          />
        )}
      </div>

      {/* Content Switching */}
      <div className="w-full overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-700 shadow-sm">
        {tableData.type === "singleObject" && (
          <SingleObjectView
            depth={depth}
            entries={tableData.entries}
            layout={layout}
            maxDepth={maxDepth}
          />
        )}

        {tableData.type === "simpleArray" && (
          <SimpleArrayView
            depth={depth}
            items={tableData.rows}
            layout={layout}
            maxDepth={maxDepth}
          />
        )}
      </div>
    </div>
  );
}
