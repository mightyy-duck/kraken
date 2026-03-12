"use client";

import {
  ChangeEvent,
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { Tooltip } from "@heroui/react";
import { Settings2, Search } from "lucide-react";
import { Table } from "@tanstack/react-table";
import { isEqual } from "lodash";

import { type ColumnControllerProps, SizeVariants, Size } from "./config";

import { useOnClickOutside } from "@/utils/event";
import Checkbox from "@/components/ui/form/checkbox";
import { cn } from "@/utils/cn";
import { TableRowData } from "@/@types/tables.types";

export function ColumnController2({
  size = "S",
  expanded = false,
  onChangeAction,
  columns,
  hidden,
  defaultHidden,
  setHiddenAction,
}: ColumnControllerProps) {
  const displayColumn = useMemo(() => {
    return columns.difference(hidden);
  }, [hidden]);
  const [isExpanded, setIsExpanded] = useState(expanded);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const styles = SizeVariants[size];

  // Sync internal state with prop
  useEffect(() => {
    setIsExpanded(expanded);
  }, [expanded]);

  const handleCollapse = useCallback(() => {
    setIsExpanded(false);
    setSearchTerm(""); // Optional: clear search on close
  }, []);

  const toggleExpand = () => setIsExpanded((prev) => !prev);

  useOnClickOutside(containerRef, handleCollapse);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleCollapse();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleCollapse]);

  // Focus search input when expanded
  useEffect(() => {
    if (isExpanded) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isExpanded]);

  // --- Handlers ---
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCheckboxChange = (
    item: string | undefined,
    isChecked: boolean,
  ) => {
    if (onChangeAction) onChangeAction();

    setHiddenAction((prev) => {
      const next = new Set(prev);

      if (!item) return next;
      if (isChecked) {
        next.add(item);
      } else {
        next.delete(item);
      }

      return next;
    });
  };

  const handleToggleAll = () => {
    if (hidden.size === 0) {
      setHiddenAction(new Set(columns));
    } else {
      setHiddenAction(new Set([]));
    }
  };

  const handleReset = () => {
    //  setHiddenAction(new Set(defaultHidden));
    setHiddenAction(defaultHidden);
  };

  // --- Derived State ---
  const filteredItems = useMemo(() => {
    return [...columns].filter((item) =>
      item.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm]);

  // const isAllSelected = displayColumn.size === hidden.size;
  // Indeterminate is true if some items are selected but not all
  // const isIndeterminate = displayColumn.size > 0 && !isAllSelected;

  return (
    <div
      ref={containerRef}
      className={cn(
        // Base layout
        "relative flex items-center justify-center rounded-full",
        styles.container,
        styles.width,
      )}
    >
      {/* Toggle Button */}
      <Tooltip
        key={`controller_setting_table`}
        showArrow
        className="text-zinc-500 text-xs"
        closeDelay={0}
        color={"default"}
        content={"Setting"}
        delay={0}
        placement="bottom"
        radius="sm"
      >
        <button
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Close columns panel" : "Open columns panel"}
          className={cn(
            "cursor-pointer rounded-full flex items-center justify-center !transition-all !duration-300",
            "focus:outline-none",
            // Hover effects
            "hover:scale-120",
            "hover:text-zinc-600 dark:hover:text-zinc-200",
            // Active state styling
            isExpanded
              ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100"
              : "text-zinc-400 bg-zinc-100 shadow-md dark:bg-zinc-700",
            styles.buttonSize,
          )}
          type="button"
          onClick={toggleExpand}
        >
          <Settings2
            className="!transition-transform !duration-500 ease-out"
            size={styles.iconSize}
            strokeWidth={styles.iconStroke}
            style={{
              transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
            }}
          />
        </button>
      </Tooltip>

      {/* Dropdown Panel */}
      <div
        className={cn(
          "absolute top-full right-0 mt-2 z-60 flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900",
          // Width of the panel
          "w-64",
          // ANIMATION: Same smooth physics as your input component
          "!transition-all !duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
          isExpanded
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-2 invisible pointer-events-none",
        )}
      >
        {/* Search Header */}
        <div className="sticky top-0 z-10 bg-white p-3 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
          <div className="relative flex items-center">
            <Search
              className="absolute left-2.5 text-zinc-400"
              size={14}
              strokeWidth={2.5}
            />
            <input
              ref={searchInputRef}
              className="h-9 w-full rounded-md bg-zinc-100 pl-8 pr-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-zinc-700"
              placeholder="Filter columns..."
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        {/* Scrollable List */}
        <div className="flex max-h-90 flex-col overflow-y-auto p-2 gap-1 custom-scrollbar">
          {filteredItems.length > 0 ? (
            filteredItems.map((item: string, index: number) => {
              // Generate a unique ID for this specific row
              const uniqueId = `checkbox-${item}-${index}`;

              return (
                <label
                  key={item || index}
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800",
                    item && displayColumn.has(item) && !hidden.has(item)
                      ? "text-zinc-900 dark:text-zinc-100"
                      : "text-zinc-500 dark:text-zinc-400",
                  )}
                  // Link label to the unique ID
                  htmlFor={uniqueId}
                >
                  <div className="relative flex items-center">
                    <Checkbox
                      // Assign the unique ID to the checkbox
                      id={uniqueId}
                      isSelected={!hidden.has(item)}
                      radius="sm"
                      size="sm"
                      onChange={() =>
                        handleCheckboxChange(item, !hidden.has(item))
                      }
                    />
                  </div>
                  <span className="text-xs uppercase">{item}</span>
                </label>
              );
            })
          ) : (
            <div className="py-4 text-center text-xs text-zinc-400">
              No columns found
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

        {/* Footer Actions */}
        <div className="bg-zinc-50/50 p-2 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between px-1">
            {/* Show All / Hide All Toggle */}
            <label
              className="flex cursor-pointer items-center gap-2"
              htmlFor="columncontroller-checkbox"
            >
              <div className="relative flex items-center">
                <Checkbox
                  id="columncontroller-checkbox"
                  isIndeterminate={
                    displayColumn.size > 0 && columns.size > displayColumn.size
                  }
                  isSelected={hidden.size === 0}
                  radius="sm"
                  size="sm"
                  onChange={handleToggleAll}
                />
              </div>
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {columns.size > displayColumn.size ? "Show All" : "Hide All"}
              </span>
            </label>

            {/* Reset Button */}
            <button
              className="hover:cursor-pointer rounded px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ColumnController({
  table,
  isExpand = false,
  size = "S",
  state = { defaultColumnVisibility: {} },
}: {
  table: Table<TableRowData>;
  isExpand?: boolean;
  size?: Size;
  state: {
    defaultColumnVisibility: Record<string, boolean>;
  };
}) {
  const styles = SizeVariants[size];

  const allColumns = table.getAllColumns();
  const visibleColumns = table.getVisibleLeafColumns();
  const hiddenColumnsCount = allColumns.length - visibleColumns.length;

  const [isExpanded, setIsExpanded] = useState(isExpand);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // --- Handlers ---
  const toggleExpand = () => setIsExpanded((prev) => !prev);
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCollapse = useCallback(() => {
    setIsExpanded(false);
    setSearchTerm(""); // Optional: clear search on close
  }, []);

  // --- Derived State ---
  const filteredItems = useMemo(() => {
    return table
      .getAllLeafColumns()
      .filter(
        (column) =>
          column.id.toLowerCase().includes(searchTerm.toLowerCase()) &&
          column.id.toLowerCase() !== "_selection",
      );
  }, [searchTerm]);

  // hooks
  useOnClickOutside(containerRef, handleCollapse);
  const isResetable = useMemo(() => {
    return !isEqual(
      state.defaultColumnVisibility,
      table.getState().columnVisibility,
    );
  }, [table.getState().columnVisibility]);

  return (
    <div
      ref={containerRef}
      className={cn(
        // Base layout
        "relative flex items-center justify-center rounded-full",
        styles.container,
        styles.width,
      )}
    >
      {/* Toggle Button */}
      <Tooltip
        key={`controller_setting_table`}
        showArrow
        className="text-zinc-500 text-xs"
        closeDelay={0}
        color={"default"}
        content={"Setting"}
        delay={0}
        placement="bottom"
        radius="sm"
      >
        <button
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Close columns panel" : "Open columns panel"}
          className={cn(
            "cursor-pointer rounded-full flex items-center justify-center !transition-all !duration-300",
            "focus:outline-none",
            // Hover effects
            "hover:scale-120",
            // Active state styling
            isExpanded
              ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100 hover:text-zinc-600 dark:hover:text-zinc-200"
              : isResetable
                ? "text-zinc-50 bg-gradient-to-br from-lime-400 to-cyan-600 shadow-md shadow-lime-400 dark:from-teal-400 dark:to-indigo-600 dark:shadow-indigo-500 dark:bg-zinc-700"
                : "text-zinc-400 bg-zinc-100 shadow-md dark:bg-zinc-700 hover:text-zinc-600 dark:hover:text-zinc-200",
            styles.buttonSize,
          )}
          type="button"
          onClick={toggleExpand}
        >
          <Settings2
            className="!transition-transform !duration-500 ease-out"
            size={styles.iconSize}
            strokeWidth={styles.iconStroke}
            style={{
              transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
            }}
          />
        </button>
      </Tooltip>

      {/* Dropdown Panel */}
      <div
        className={cn(
          "absolute top-full right-0 mt-2 z-60 flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900",
          // Width of the panel
          "w-64",
          // ANIMATION: Same smooth physics as your input component
          "!transition-all !duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
          isExpanded
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-2 invisible pointer-events-none",
        )}
      >
        {/* Search Header */}
        <div className="sticky top-0 z-10 bg-white p-3 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
          <div className="relative flex items-center">
            <Search
              className="absolute left-2.5 text-zinc-400"
              size={14}
              strokeWidth={2.5}
            />
            <input
              ref={searchInputRef}
              className="h-9 w-full rounded-md bg-zinc-100 pl-8 pr-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-zinc-700"
              placeholder="Filter columns..."
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        {/* Scrollable List */}
        <div className="flex max-h-90 flex-col overflow-y-auto p-2 gap-1 custom-scrollbar">
          {/* Loop through all columns to create toggles */}
          {filteredItems.length > 0 ? (
            filteredItems.map((column) => {
              return (
                <label
                  key={column.id}
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800",
                    column.getIsVisible()
                      ? "text-zinc-900 dark:text-zinc-100"
                      : "text-zinc-500 dark:text-zinc-400",
                  )}
                  // Link label to the unique ID
                  htmlFor={column.id}
                >
                  <div className="relative flex items-center">
                    <Checkbox
                      // Assign the unique ID to the checkbox
                      id={column.id}
                      isSelected={column.getIsVisible()}
                      radius="sm"
                      size="sm"
                      onChange={column.getToggleVisibilityHandler()}
                    />
                  </div>
                  <span className="text-xs uppercase">{column.id}</span>
                </label>
              );
            })
          ) : (
            <div className="py-4 text-center text-xs text-zinc-400">
              No columns found
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

        {/* Footer Actions */}
        <div className="bg-zinc-50/50 p-2 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between px-1">
            {/* Show All / Hide All Toggle */}
            <label
              className="flex cursor-pointer items-center gap-2"
              htmlFor="columncontroller-checkbox"
            >
              <div className="relative flex items-center">
                <Checkbox
                  id="columncontroller-checkbox"
                  isIndeterminate={
                    visibleColumns.length > 0 &&
                    allColumns.length > visibleColumns.length
                  }
                  isSelected={hiddenColumnsCount === 0}
                  radius="sm"
                  size="sm"
                  onChange={(event: ChangeEvent<HTMLInputElement>) => {
                    const isChecked =
                      event.target.checked ||
                      (visibleColumns.length > 0 &&
                        allColumns.length > visibleColumns.length);

                    table.toggleAllColumnsVisible(isChecked);
                  }}
                />
              </div>
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {allColumns.length > visibleColumns.length
                  ? "Show All"
                  : "Hide All"}
              </span>
            </label>

            {/* Reset Button */}
            <button
              className="hover:cursor-pointer rounded px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              onClick={() => table.resetColumnVisibility()}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
