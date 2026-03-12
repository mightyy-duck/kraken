"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  Dispatch,
  SetStateAction,
} from "react";
import { Search, X } from "lucide-react";
import { Tooltip } from "@heroui/react";

import { useOnClickOutside } from "@/utils/event";
import { cn } from "@/utils/cn";

// --- Configuration ---
type SizeVariant = {
  container: string;
  expandedWidth: string;
  collapsedWidth: string;
  iconSize: number;
  iconStroke: number;
  textSize: string;
  inputPadding: string;
  buttonSize: string;
};

type Size = "S" | "M" | "L";

const sizeVariants: Record<Size, SizeVariant> = {
  S: {
    container: "h-8",
    expandedWidth: "w-64",
    collapsedWidth: "w-8",
    iconSize: 16,
    iconStroke: 2.5,
    textSize: "text-sm",
    inputPadding: "pl-8 pr-8",
    buttonSize: "h-8 w-8",
  },
  M: {
    container: "h-10",
    expandedWidth: "w-80",
    collapsedWidth: "w-10",
    iconSize: 20,
    iconStroke: 2,
    textSize: "text-base",
    inputPadding: "pl-10 pr-10",
    buttonSize: "h-10 w-10",
  },
  L: {
    container: "h-12",
    expandedWidth: "w-96",
    collapsedWidth: "w-12",
    iconSize: 24,
    iconStroke: 2,
    textSize: "text-lg",
    inputPadding: "pl-12 pr-12",
    buttonSize: "h-12 w-12",
  },
};

interface ExpandInputProps<T extends string> {
  size?: Size;
  expanded?: boolean;
  onChange?: (value?: T) => unknown;
  setValue?: Dispatch<SetStateAction<T>>;
  value?: string;
}

export default function ExpandInput<T extends string>({
  size = "S",
  expanded = false,
  onChange,
  setValue,
  value = "",
}: ExpandInputProps<T>) {
  const [isExpanded, setIsExpanded] = useState(expanded);
  const [searchValue, setSearchValue] = useState(value);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const styles = sizeVariants[size];

  // Sync internal state with prop
  useEffect(() => {
    setIsExpanded(searchValue.length > 0 || expanded);
  }, [expanded]);

  // Focus management
  useEffect(() => {
    if (isExpanded) {
      const timer = setTimeout(() => inputRef.current?.focus(), 200);

      return () => clearTimeout(timer);
    }
  }, [isExpanded]);

  const handleCollapse = useCallback(() => {
    if (!expanded && !searchValue) {
      setIsExpanded(false);
      setSearchValue("");
      inputRef.current?.blur();
    }
  }, [expanded, searchValue]);

  useOnClickOutside(containerRef, handleCollapse);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleCollapse();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleCollapse]);

  const handleUpdate = (newValue: T) => {
    setValue?.(newValue);
    onChange?.(newValue);
  };

  const handleClear = () => {
    // Now this works! TypeScript knows "" is a valid T because T extends string.
    setSearchValue("");
    handleUpdate("" as T); // Use 'as T' to satisfy the specific subtype of T

    inputRef.current?.focus();
  };

  const handleExpand = () => setIsExpanded(true);

  return (
    <div
      ref={containerRef}
      className={cn(
        // Base layout
        "relative flex items-center rounded-full border border-transparent cursor-pointer",
        // Colors
        "bg-zinc-100 dark:bg-zinc-800",
        // ANIMATION: Increased duration to 700ms and used a custom 'expo-out' bezier for a very smooth slow-down
        "!transition-all !duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
        styles.container,
        isExpanded
          ? `${styles.expandedWidth} shadow-md shadow-lime-800/50 dark:shadow-teal-500/50 border-cyan-600 dark:border-cyan-700`
          : `${styles.collapsedWidth} bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800`,
      )}
    >
      {/* Search Icon / Toggle Button */}
      <Tooltip
        key={`controller_search_table`}
        showArrow
        className="text-zinc-500 text-xs"
        closeDelay={0}
        color={"default"}
        content={"Search"}
        delay={0}
        placement="bottom"
        radius="sm"
      >
        <button
          aria-label={isExpanded ? "Search active" : "Open search"}
          className={cn(
            "cursor-pointer rounded-full absolute left-0 top-0 z-10 flex items-center justify-center text-zinc-400",
            "focus:outline-none",
            "hover:scale-120 hover:text-zinc-500 dark:hover:text-white",
            // ANIMATION: Match the container's duration and easing
            "!transition-all !duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
            // Button styling: Fade out the background/shadow when expanding
            isExpanded
              ? "bg-transparent shadow-none"
              : "bg-zinc-100 shadow-md dark:bg-zinc-700",
            styles.buttonSize,
          )}
          disabled={isExpanded}
          type="button"
          onClick={handleExpand}
        >
          <Search
            className={cn(
              "!transition-colors !duration-500",
              // isExpanded
              //   ? "text-zinc-800 dark:text-zinc-100"
              //   : "text-zinc-500 dark:text-zinc-400"
            )}
            size={styles.iconSize}
            strokeWidth={styles.iconStroke}
          />
        </button>
      </Tooltip>

      {/* Input Field */}
      <input
        ref={inputRef}
        className={cn(
          "h-full w-full bg-transparent outline-none placeholder:text-zinc-400 dark:text-white",
          styles.textSize,
          styles.inputPadding,
          // ANIMATION: Wait 200ms before fading in text so the container has opened up enough
          "!transition-opacity !duration-500 ease-out",
          isExpanded
            ? "opacity-100 delay-200"
            : "opacity-0 pointer-events-none",
        )}
        placeholder="Search..."
        type="text"
        value={searchValue}
        onChange={(e) => {
          setSearchValue(e.target.value);
          handleUpdate(e.target.value as T);
        }}
      />

      {/* Clear 'X' Button */}
      <button
        aria-label="Clear search"
        className={cn(
          "absolute right-0 top-0 z-10 flex items-center justify-center text-zinc-400 hover:text-red-500",
          // ANIMATION: Match container easing
          "!transition-all !duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
          styles.buttonSize,
          isExpanded && searchValue
            ? "opacity-100 scale-100 rotate-0"
            : "opacity-0 scale-50 rotate-90 pointer-events-none",
        )}
        type="button"
        onClick={handleClear}
      >
        <X size={styles.iconSize * 0.9} />
      </button>
    </div>
  );
}
