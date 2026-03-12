import { useRef, useEffect, ChangeEvent } from "react";

import { cn } from "@/utils/cn";
// --- Local Checkbox Component (Replaces external dependency) ---
interface CheckboxProps {
  id?: string;
  isSelected?: boolean;
  isDisabled?: boolean;
  isIndeterminate?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  radius?: "none" | "sm" | "md" | "lg" | "full";
  size?: "sm" | "md" | "lg";
}

export default function Checkbox({
  id,
  isSelected,
  isDisabled,
  isIndeterminate,
  onChange,
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = !!isIndeterminate;
    }
  }, [isIndeterminate]);

  return (
    <div className="relative flex items-center justify-center">
      <input
        ref={inputRef}
        checked={isSelected || !!isIndeterminate}
        className={cn(
          "peer h-4 w-4 cursor-pointer appearance-none rounded border border-zinc-400 bg-white transition-all hover:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-600 dark:bg-zinc-800",
          // Active state styles (checked or indeterminate)
          (isSelected || isIndeterminate) &&
            "border-zinc-900 bg-zinc-600 dark:border-zinc-50 dark:bg-zinc-50",
        )}
        disabled={isDisabled}
        id={id}
        type="checkbox"
        onChange={onChange}
      />

      {/* Icons container */}
      <div
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center text-white transition-opacity dark:text-zinc-900",
          isSelected || isIndeterminate ? "opacity-100" : "opacity-0",
        )}
      >
        {isIndeterminate ? (
          // Indeterminate Dash
          <div className="h-0.5 w-2 bg-current rounded-full" />
        ) : (
          // Checkmark
          <svg
            fill="none"
            height="10"
            viewBox="0 0 12 12"
            width="10"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3.5 6L5 7.5L8.5 4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
