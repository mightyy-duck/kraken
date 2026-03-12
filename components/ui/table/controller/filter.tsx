"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ListFilter, Trash2, Plus, X } from "lucide-react";
import { Tooltip } from "@heroui/react";

import {
  type FilterControllerProps,
  type FilterItem,
  SizeVariants,
} from "./config";

import { useOnClickOutside } from "@/utils/event";
import { cn } from "@/utils/cn";

// --- Constants ---
const COLUMN_ITEMS = [
  "UUID",
  "ID",
  "Joined Date",
  "Normal",
  "Status Chip",
  "Status Dot",
  "Link",
  "Actions",
];

const OPERATORS = [
  "contains",
  "equals",
  "startsWith",
  "endsWith",
  "isEmpty",
  "isNotEmpty",
];

const LOGIC_OPERATORS = ["and", "or"];

export default function FilterController({
  size = "S",
  expanded = false,
  onFilterChange,
}: FilterControllerProps) {
  const [isExpanded, setIsExpanded] = useState(expanded);
  const containerRef = useRef<HTMLDivElement>(null);
  const styles = SizeVariants[size];

  // Initial Filter State
  const [filters, setFilters] = useState<FilterItem[]>([
    {
      id: "1",
      column: COLUMN_ITEMS[0],
      operator: "contains",
      value: "",
      logic: "and",
    },
  ]);

  // Sync internal state with prop
  useEffect(() => {
    setIsExpanded(expanded);
  }, [expanded]);

  // Notify parent of changes
  useEffect(() => {
    if (onFilterChange) {
      onFilterChange(filters);
    }
  }, [filters, onFilterChange]);

  const handleCollapse = useCallback(() => {
    setIsExpanded(false);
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

  // --- Filter Logic Handlers ---

  const addFilter = () => {
    const newFilter: FilterItem = {
      id: crypto.randomUUID(),
      column: COLUMN_ITEMS[0],
      operator: "contains",
      value: "",
      logic: "and",
    };

    setFilters([...filters, newFilter]);
  };

  const removeFilter = (id: string) => {
    if (filters.length > 1) {
      setFilters(filters.filter((f) => f.id !== id));
    }
  };

  const removeAllFilters = () => {
    setFilters([
      {
        id: "1",
        column: COLUMN_ITEMS[0],
        operator: "contains",
        value: "",
        logic: "and",
      },
    ]);
  };

  const updateFilter = (id: string, field: keyof FilterItem, value: string) => {
    setFilters(
      filters.map((f) => (f.id === id ? { ...f, [field]: value } : f)),
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex items-center justify-center rounded-full",
        styles.container,
        styles.width,
      )}
    >
      {/* Toggle Button */}

      <Tooltip
        key={`controller_filter_table`}
        showArrow
        className="text-zinc-500 text-xs"
        closeDelay={0}
        color={"default"}
        content={"Filter"}
        delay={0}
        placement="bottom"
        radius="sm"
      >
        <button
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Close filters" : "Open filters"}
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
          <ListFilter
            className="!transition-transform !duration-500 ease-out"
            size={styles.iconSize}
            strokeWidth={styles.iconStroke}
            style={{
              transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
            }}
          />
        </button>
      </Tooltip>

      {/* Filter Panel */}
      <div
        className={cn(
          "absolute top-full right-0 mt-2 z-60 flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900",
          // Width: Adaptive but generally wider for the form
          "w-[90vw] max-w-[500px] sm:w-[500px]",
          "!transition-all !duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
          isExpanded
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-2 invisible pointer-events-none",
        )}
      >
        {/* Content Area */}
        <div className="flex flex-col p-4 gap-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {filters.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-zinc-400">
              <span className="text-sm">No filters applied</span>
            </div>
          ) : (
            filters.map((filter, index) => (
              <div
                key={filter.id}
                className="group relative flex flex-col gap-3 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/50 animate-in fade-in slide-in-from-top-2 !duration-300"
              >
                {/* Top Row: Delete & Logic (if applicable) */}
                <div className="flex items-center justify-between">
                  {/* Logic Operator (Only show if not first item) */}
                  {index > 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-zinc-400">
                        Logic
                      </span>
                      <select
                        className="h-7 w-20 rounded-md border border-zinc-200 bg-white px-2 text-xs text-zinc-700 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                        value={filter.logic}
                        onChange={(e) =>
                          updateFilter(filter.id, "logic", e.target.value)
                        }
                      >
                        {LOGIC_OPERATORS.map((op) => (
                          <option key={op} value={op}>
                            {op.charAt(0).toUpperCase() + op.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div />
                  )}{" "}
                  {/* Spacer if no logic */}
                  <button
                    className="group/bin-button cursor-pointer p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-400/20 rounded-md !transition-colors"
                    title="Delete filter"
                    onClick={() => removeFilter(filter.id)}
                  >
                    <Trash2
                      className="group-hover/bin-button:scale-110"
                      size={16}
                    />
                  </button>
                </div>

                {/* Filter Fields Container */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {/* Column Selector */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase font-bold text-zinc-400">
                      Column
                    </span>
                    <select
                      className="w-full h-9 rounded-md border border-zinc-200 bg-white px-2 text-sm text-zinc-700 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                      id={`filtercontroller-logic-id_${index}`}
                      value={filter.column}
                      onChange={(e) =>
                        updateFilter(filter.id, "column", e.target.value)
                      }
                    >
                      {COLUMN_ITEMS.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Operator Selector */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase font-bold text-zinc-400">
                      Operator
                    </span>
                    <select
                      className="w-full h-9 rounded-md border border-zinc-200 bg-white px-2 text-sm text-zinc-700 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                      value={filter.operator}
                      onChange={(e) =>
                        updateFilter(filter.id, "operator", e.target.value)
                      }
                    >
                      {OPERATORS.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Value Input */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase font-bold text-zinc-400">
                      Value
                    </span>
                    <input
                      className="w-full h-9 rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-700 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                      placeholder="Filter value..."
                      type="text"
                      value={filter.value}
                      onChange={(e) =>
                        updateFilter(filter.id, "value", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

        {/* Footer Actions */}
        <div className="bg-zinc-50 p-3 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between">
            <button
              className="cursor-pointer flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 !transition-colors dark:text-blue-400 dark:hover:bg-blue-900/20"
              onClick={addFilter}
            >
              <Plus size={14} />
              Add filter
            </button>

            {filters.length > 0 && (
              <button
                className="cursor-pointer flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 !transition-colors dark:text-red-400 dark:hover:bg-red-900/20"
                onClick={removeAllFilters}
              >
                <X size={14} />
                Remove all
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
