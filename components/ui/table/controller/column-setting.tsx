"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Tooltip } from "@heroui/react";
import {
  EllipsisVertical,
  ArrowUp,
  ArrowDown,
  Pin,
  EyeOff,
  Filter,
  Columns,
  ListRestart,
} from "lucide-react";

import { type ColumnSettingControllerProps, SizeVariants } from "./config";

import { cn } from "@/utils/cn";
import { useCapture } from "@/hooks/use-capture";
import { useOnClickOutside } from "@/utils/event";

export default function ColumnSettingController({
  column,
  target,
  size = "S",
  expanded = false,
}: ColumnSettingControllerProps) {
  const { isCapturing } = useCapture({
    fileName: "report",
    extension: "png",
    ref: target,
  });
  const [isExpanded, setIsExpanded] = useState(expanded);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const styles = SizeVariants[size];

  const handleCollapse = useCallback(() => {
    setIsExpanded(false);
  }, []);

  const toggleExpand = () => setIsExpanded((prev) => !prev);

  // All Effect
  useOnClickOutside(containerRef, handleCollapse);
  useEffect(() => {
    setIsExpanded(expanded);
  }, [expanded]);

  const MenuItem = ({
    icon: Icon,
    label,
    onClick,
    active = false,
    rotate = 0,
  }: any) => (
    <button
      className={cn(
        "hover:cursor-pointer w-full flex items-center px-3 py-2 text-xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 !transition-all !duration-200",
        active
          ? "text-blue-500 bg-blue-300/20 dark:text-blue-400 dark:bg-blue-900/20"
          : "text-zinc-700 dark:text-zinc-300",
      )}
      onClick={() => {
        onClick();
        handleCollapse();
      }}
    >
      <div
        className={cn(
          "mr-3 flex-shrink-0",
          active ? "text-blue-500 dark:text-blue-400" : "text-zinc-400",
        )}
      >
        <Icon size={16} style={{ transform: `rotate(${rotate}deg)` }} />
      </div>
      <span className="flex-grow text-left">{label}</span>
    </button>
  );

  const Divider = () => (
    <div className="h-[1px] bg-zinc-200 dark:bg-zinc-700 my-1" />
  );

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

  useEffect(() => {
    if (isCapturing) setIsExpanded(false);
  }, [isCapturing]);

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
        key={`controller_export_table`}
        showArrow
        className="text-zinc-500 text-xs"
        closeDelay={0}
        color={"default"}
        content={"Property"}
        delay={0}
        placement="bottom"
        radius="sm"
      >
        <button
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Close columns panel" : "Open columns panel"}
          className={cn(
            "group/export-button",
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
          <EllipsisVertical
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
          "absolute top-full right-0 mt-2 z-55 flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl shadow-zinc-400/50 dark:shadow-zinc-800/50  dark:border-zinc-700 dark:bg-zinc-900",
          // Width of the panel
          "w-48",
          // ANIMATION: Same smooth physics as your input component
          "!transition-all !duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
          isExpanded
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-2 invisible pointer-events-none",
        )}
      >
        {/* Group 1: Sorting */}
        <MenuItem
          active={column.getIsSorted() === "asc"}
          icon={ArrowUp}
          label="Sort by ASC"
          onClick={() => column.toggleSorting(false)}
        />
        <MenuItem
          active={column.getIsSorted() === "desc"}
          icon={ArrowDown}
          label="Sort by DESC"
          onClick={() => column.toggleSorting(true)}
        />

        {/* ⬇️ NEW: Unsort/Clear Sort */}
        {column.getIsSorted() && (
          <MenuItem
            icon={ListRestart}
            label="Unsort"
            onClick={() => column.clearSorting()}
          />
        )}

        <Divider />

        {/* Group 2: Pinning */}
        <MenuItem
          active={column.getIsPinned() === "left"}
          icon={Pin}
          label="Pin to left"
          rotate={30}
          onClick={() => column.pin("left")}
        />
        <MenuItem
          active={column.getIsPinned() === "right"}
          icon={Pin}
          label="Pin to right"
          rotate={-30}
          onClick={() => column.pin("right")}
        />
        {column.getIsPinned() && (
          <MenuItem
            icon={Pin}
            label="Unpin"
            onClick={() => column.pin(false)}
          />
        )}

        <Divider />

        {/* Group 3: Filtering & Visibility */}
        <MenuItem
          icon={Filter}
          label="Filter"
          onClick={() => {
            /* Trigger filter UI */
          }}
        />

        <Divider />

        <MenuItem
          icon={EyeOff}
          label="Hide column"
          onClick={() => column.toggleVisibility(false)}
        />
        <MenuItem
          icon={Columns}
          label="Manage columns"
          onClick={() => {
            /* Open your ColumnController modal */
          }}
        />
      </div>
    </div>
  );
}
