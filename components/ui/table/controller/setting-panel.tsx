"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  Dispatch,
  SetStateAction,
} from "react";
import { Tooltip, Switch, Slider } from "@heroui/react";
import {
  Settings2,
  Maximize2,
  Layers,
  Layout,
  Download,
  FileText,
  FileJson,
  ArrowDownRight,
  Zap,
  RotateCcw,
  Table as TableIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { type Size, SizeVariants } from "./config";

import { cn } from "@/utils/cn";
import { useOnClickOutside } from "@/utils/event";

interface SubTableSettingPaneProps {
  size?: Size;
  isRounded?: boolean;
  isOpen?: boolean;
  autoExpand?: boolean;
  onSelectionChange?: (selected: boolean) => void;
  onExpansionChange?: (selected: boolean) => void;
  layout?: "horizontal" | "vertical";
  depth: number;
  updateCurrentDepthAction: Dispatch<SetStateAction<number>>;
  nestedExport?: boolean;
  updateNestedExportAction?: Dispatch<SetStateAction<boolean>>;
  maxDepth?: number | null;
  updateMaxDepth?: Dispatch<SetStateAction<number>>;
}

export default function SubTableSettingPanel({
  size = "XS",
  isOpen = false,
  isRounded = false,
  autoExpand,
  onSelectionChange,
  onExpansionChange,
  layout = "horizontal",
  depth = 5,
  updateCurrentDepthAction,
  nestedExport = false,
  updateNestedExportAction,
  maxDepth,
  // updateMaxDepth,
}: SubTableSettingPaneProps) {
  const [activeTab, setActiveTab] = useState("general");
  const [isOpened, setIsOpen] = useState(isOpen);
  // const [compactMode, setCompactMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const styles = SizeVariants[size];

  // Sync internal state with prop
  useEffect(() => {
    setIsOpen(isOpen);
  }, [isOpen]);

  const handleCollapse = useCallback(() => {
    setIsOpen(false);
    // setSearchTerm(""); // Optional: clear search on close
  }, []);

  const toggleExpand = () => setIsOpen((prev) => !prev);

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
    if (isOpened) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpened]);

  return (
    <div
      ref={containerRef}
      className={cn(
        // Base layout
        "relative flex items-center justify-center",
        isRounded ? "rounded-full" : "rounded-sm",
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
          aria-expanded={isOpened}
          aria-label={isOpened ? "Close columns panel" : "Open columns panel"}
          className={cn(
            "cursor-pointer flex items-center justify-center !transition-all !duration-300",
            isRounded ? "rounded-full" : "rounded-sm",
            "focus:outline-none",
            // Hover effects
            "hover:scale-120",
            "hover:text-zinc-600 dark:hover:text-zinc-200",
            // Active state styling
            isOpened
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
              transform: isOpened ? "rotate(90deg)" : "rotate(0deg)",
            }}
          />
        </button>
      </Tooltip>

      {/* Dropdown Panel */}
      <div
        className={cn(
          "text-zinc-400",
          "text-[10px]",
          "w-auto my-1",
          "absolute top-full right-0 mt-2 z-52 flex flex-col overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900",

          // ANIMATION: Same smooth physics as your input component
          "!transition-all !duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
          isOpened
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-2 invisible pointer-events-none",
        )}
      >
        <div className="px-2">
          {/* Header */}
          <div className="flex flex-col items-start pt-2 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-1">
              <Settings2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              <h4 className="text-lg font-bold tracking-tight text-zinc-800 dark:text-zinc-100">
                Table Settings
              </h4>
            </div>
            <p className="text-xs text-zinc-500 font-medium">
              Customize your data view and export preferences.
            </p>
          </div>
          <motion.header
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col"
            initial={{ opacity: 0, y: -20 }}
          >
            <nav className="flex bg-zinc-200/50 p-1 rounded-sm border border-zinc-200/50 dark:bg-zinc-600/50 dark:border-zinc-500/50">
              {[
                { id: "general", label: "General", icon: Layout },
                { id: "nesting", label: "Nesting", icon: Layers },
                { id: "export", label: "Export", icon: Download },
              ].map((tab) => (
                <button
                  key={tab.id}
                  className={
                    "group hover:cursor-pointer relative flex items-center gap-2 px-4 py-1.25 rounded-sm text-xs font-black transition-all duration-300"
                  }
                  onClick={() => setActiveTab(tab.id as string)}
                >
                  {activeTab === tab.id && (
                    <motion.div
                      className="absolute inset-0 bg-zinc-50 dark:bg-zinc-700 shadow-sm shadow-indigo-100 dark:shadow-zinc-800 rounded-sm"
                      layoutId="activeTab"
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 flex items-center gap-2",
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-lime-400 to-cyan-600 dark:from-cyan-400 dark:to-indigo-400 text-transparent bg-clip-text"
                        : "text-zinc-400 dark:text-zinc-600 hover:text-zinc-500 dark:hover:text-zinc-400",
                    )}
                  >
                    <tab.icon
                      className={cn(
                        activeTab === tab.id
                          ? "text-zinc-500 dark:text-zinc-400"
                          : "text-zinc-300 dark:text-zinc-600",
                      )}
                      size={16}
                    />
                    {tab.label}
                  </span>
                </button>
              ))}
            </nav>
          </motion.header>

          {/* Body */}
          <AnimatePresence mode="wait">
            {activeTab === "general" && (
              <div className="mb-4 p-4">
                <div className="space-y-3 animate-in fade-in slide-in-from-right-2 duration-300">
                  {/* Orientation Toggle */}
                  <div className="flex items-center justify-between py-2 px-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                        {/* <RotateCcw
                        size={14}
                        className={
                          layout === "vertical" ? "rotate-90 text-cyan-500" : ""
                        }
                      /> */}
                        Vertical Layout
                      </span>
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                        Rotate columns to rows
                      </span>
                    </div>
                    <Switch
                      className="w-[150px]"
                      classNames={{
                        wrapper: "!w-[30px] !h-[18px] px-0",
                        thumb: cn(
                          "!h-[16px] group-data-[selected=true]:ms-3",
                          "!transition-all !duration-300",
                        ),
                      }}
                      color="success"
                      isSelected={layout === "vertical"}
                      size="sm"
                      onValueChange={onSelectionChange}
                    />
                  </div>

                  {/* Compact Mode Toggle */}
                  {false && (
                    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                          <Zap
                            className={
                              false || "compactMode"
                                ? "text-amber-500 fill-amber-500"
                                : ""
                            }
                            size={14}
                          />
                          Compact Mode
                        </span>
                        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                          Minimize row padding
                        </span>
                      </div>
                      {/* <CustomSwitch isSelected={compactMode} onValueChange={setCompactMode} /> */}
                    </div>
                  )}

                  {false && (
                    <div className="space-y-3 px-1">
                      <span className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">
                        Visibility Presets
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {["Head", "Foot", "Page", "Select"].map((item) => (
                          <button
                            key={item}
                            className={cn(
                              "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400",
                              "hover:cursor-pointer py-2 rounded-md text-[11px] font-bold border border-zinc-200 dark:border-zinc-700 hover:border-cyan-500/50 transition-colors",
                            )}
                          >
                            Show {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "nesting" && (
              <div className="mb-4 p-4">
                <div className="space-y-3 animate-in fade-in slide-in-from-right-2 duration-300">
                  <div className="space-y-4 px-1">
                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                          <Maximize2 className="text-cyan-500" size={14} />
                          Max Nesting Depth
                        </span>
                        <span className="text-[10px] text-zinc-400 uppercase font-bold">
                          Limits sub-table recursion
                        </span>
                      </div>
                      <span className="text-[10px] font-black bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-sm">
                        LEVEL {depth}
                      </span>
                    </div>

                    <Slider
                      className="max-w-md"
                      color="warning"
                      defaultValue={depth}
                      label="Depth"
                      maxValue={maxDepth || 5}
                      minValue={0}
                      showSteps={true}
                      size="sm"
                      step={1}
                      onChangeEnd={(value: number | number[]) => {
                        updateCurrentDepthAction(
                          Array.isArray(value) ? value.pop() || 0 : value,
                        );
                      }}
                    />

                    <div className="p-3 bg-cyan-500/5 dark:bg-cyan-500/10 rounded-md border-l-2 border-cyan-500">
                      <p className="text-[11px] font-bold text-cyan-700 dark:text-cyan-400 italic">
                        Depth levels higher than 3 may reduce performance on
                        complex datasets.
                      </p>
                    </div>
                  </div>

                  {false && (
                    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                          <ArrowDownRight className="text-zinc-400" size={14} />
                          Auto-Expand
                        </span>
                        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                          Open sub-tables on load
                        </span>
                      </div>
                      <Switch
                        className="w-[150px]"
                        classNames={{
                          wrapper: "!w-[30px] !h-[18px] px-0",
                          thumb: cn(
                            "!h-[16px] group-data-[selected=true]:ms-3",
                            "!transition-all !duration-300",
                          ),
                        }}
                        color="success"
                        isSelected={autoExpand}
                        size="sm"
                        onValueChange={onExpansionChange}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "export" && (
              <div className="mb-4 p-4">
                <div className="space-y-3 animate-in fade-in slide-in-from-right-2 duration-300">
                  <div className="space-y-3 px-1">
                    <span className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">
                      Choose Format
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "CSV", icon: FileText },
                        { label: "Excel", icon: TableIcon },
                        { label: "JSON", icon: FileJson },
                      ].map((format) => (
                        <button
                          key={format.label}
                          className="hover:cursor-pointer flex flex-col items-center gap-2 p-3 rounded-md bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 hover:border-cyan-500 group transition-all"
                        >
                          <format.icon
                            className="text-zinc-400 group-hover:text-cyan-500 transition-colors"
                            size={18}
                          />
                          <span className="text-[10px] font-black text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200">
                            {format.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-px bg-zinc-100 dark:bg-zinc-800" />

                  {false && (
                    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                          Include Sub-Data
                        </span>
                        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                          Flatten nested tables in file
                        </span>
                      </div>
                      <Switch
                        className="w-[150px]"
                        classNames={{
                          wrapper: "!w-[30px] !h-[18px] px-0",
                          thumb: cn(
                            "!h-[16px] group-data-[selected=true]:ms-3",
                            "!transition-all !duration-300",
                          ),
                        }}
                        color="success"
                        isSelected={nestedExport}
                        size="sm"
                        onValueChange={updateNestedExportAction}
                      />
                    </div>
                  )}

                  <button className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-bold shadow-lg shadow-cyan-600/20 transition-all flex items-center justify-center gap-2">
                    <Download size={14} />
                    Download Export File
                  </button>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
        {/* Footer */}
        <div className="px-6 py-4 bg-zinc-200/50 dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <button className="hover:cursor-pointer flex items-center gap-1.5 text-[10px] font-black text-zinc-400 uppercase hover:text-red-500 transition-colors">
            <RotateCcw size={12} />
            Reset Defaults
          </button>
          <div className="flex gap-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  activeTab ===
                  (i === 1 ? "general" : i === 2 ? "nesting" : "export")
                    ? "w-6 bg-cyan-500"
                    : "w-2 bg-zinc-200 dark:bg-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
