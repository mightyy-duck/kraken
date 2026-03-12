"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowDownToLine,
  Download,
  FileBracesCorner,
  FileImage,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { Tooltip } from "@heroui/react";

import {
  type ColumnItemProps,
  type ExportControllerProps,
  SizeVariants,
} from "./config";

import { cn } from "@/utils/cn";
import { useCapture } from "@/hooks/use-capture";
import { type ExportFormat } from "@/utils/capture";
import { exportToJson, exportToCsv, exportToXlsx } from "@/utils/exporter";
import { useOnClickOutside } from "@/utils/event";

// --- Constants ---
const COLUMN_ITEMS: ColumnItemProps[] = [
  {
    name: "JSON",
    icon: FileBracesCorner,
  },
  {
    name: "SVG",
    icon: FileImage,
  },
  {
    name: "PNG",
    icon: FileImage,
  },
  {
    name: "JPEG",
    icon: FileImage,
  },
  {
    name: "PDF",
    icon: FileText,
  },
  {
    name: "CSV",
    icon: FileSpreadsheet,
  },
  {
    name: "XLSX",
    icon: FileSpreadsheet,
  },
];

const EXPORTNAME = "ReportTable";

export default function ExportController({
  target,
  record,
  size = "S",
  expanded = false,
}: ExportControllerProps) {
  const { isCapturing, capture } = useCapture({
    fileName: "report",
    extension: "png",
    ref: target,
  });
  const [isExpanded, setIsExpanded] = useState(expanded);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const styles = SizeVariants[size];

  // Sync internal state with prop
  const handleExport = (exportFormat: string) => {
    // Ensure the string is strictly one of the allowed types before casting
    const validImageFormats = ["png", "jpeg", "svg", "pdf"];

    if (validImageFormats.includes(exportFormat)) {
      // FIX: Use 'as ExportFormat' instead of 'as keyof ExportFormat'
      capture({
        extension: exportFormat as ExportFormat,
        fileName: EXPORTNAME,
      });
    } else if (["json", "csv", "xlsx"].includes(exportFormat)) {
      if (exportFormat === "json") {
        exportToJson({ data: record, fileName: EXPORTNAME });
      }

      if (exportFormat === "csv") {
        exportToCsv({ data: record, fileName: EXPORTNAME });
      }

      if (exportFormat === "xlsx") {
        exportToXlsx({ data: record, fileName: EXPORTNAME });
      }
    } else {
      console.warn(`Unsupported format: ${exportFormat}`);
    }
  };

  const handleCollapse = useCallback(() => {
    setIsExpanded(false);
  }, []);

  const toggleExpand = () => setIsExpanded((prev) => !prev);

  // All Effect
  useOnClickOutside(containerRef, handleCollapse);
  useEffect(() => {
    setIsExpanded(expanded);
  }, [expanded]);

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
        content={"Export"}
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
          <Download
            className={cn(
              !isExpanded && "group-hover/export-button:animate-bounce",
            )}
            size={styles.iconSize}
            strokeWidth={styles.iconStroke}
          />
        </button>
      </Tooltip>

      {/* Dropdown Panel */}
      <div
        className={cn(
          "absolute top-full right-0 mt-2 z-60 flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900",
          // Width of the panel
          "w-48",
          // ANIMATION: Same smooth physics as your input component
          "!transition-all !duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
          isExpanded
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-2 invisible pointer-events-none",
        )}
      >
        <div className="flex flex-col p-2 gap-1">
          {COLUMN_ITEMS.map((item) => (
            <button
              key={item.name}
              className={cn(
                `group`,
                "flex items-center justify-between cursor-pointer rounded-md px-3 py-2 text-sm font-medium text-zinc-500 !transition-colors hover:bg-zinc-100 hover:text-blue-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-500",
                // Staggered fade-in for items could be added here if desired
                "!transition-opacity !duration-500",
              )}
              onClick={() => handleExport(item.name.toLowerCase())}
            >
              <div className="flex items-center text-xs justify-between gap-2">
                <item.icon />
                <p>{item.name}</p>
              </div>
              <ArrowDownToLine
                className={`group-hover:animate-bounce`}
                size={14}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
