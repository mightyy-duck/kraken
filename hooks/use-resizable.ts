"use client";

import { useState, useCallback, useEffect, useMemo } from "react";

// The position can now be any of the four cardinal directions
export type DrawerPosition = "left" | "right" | "top" | "bottom";

interface UseResizableProps {
  initialSize?: number;
  minSize?: number | string;
  maxSize?: number | string;
  position?: DrawerPosition;
}

/**
 * Parses a size value (number or percentage string) into pixels.
 * @param size The size value to parse (e.g., 200, "25%").
 * @param dimension The screen dimension to calculate percentages against ('width' or 'height').
 * @returns The size in pixels.
 */
const parseSizeToPixels = (
  size: number | string,
  dimension: "width" | "height",
): number => {
  // If it's already a number, it's in pixels. Return it directly.
  if (typeof size === "number") {
    return size;
  }

  // If it's a percentage string, calculate the pixel value.
  if (typeof size === "string" && size.endsWith("%")) {
    const percentage = parseFloat(size.slice(0, -1));

    if (isNaN(percentage)) return 0; // Handle invalid format like "ab%"

    const total =
      dimension === "width" ? window.innerWidth : window.innerHeight;

    return (percentage / 100) * total;
  }

  // Fallback for strings without '%', like "300".
  return parseFloat(size) || 0;
};

export function useResizable({
  initialSize = 240,
  minSize = 240,
  maxSize = Infinity,
  position = "right",
}: UseResizableProps = {}) {
  const dimension = useMemo(
    () => (position === "top" || position === "bottom" ? "height" : "width"),
    [position],
  );

  const [size, setSize] = useState(() => {
    // Ensure window is defined (for SSR safety) before parsing initial size
    if (typeof window === "undefined") return 288;

    return parseSizeToPixels(initialSize, dimension);
  });
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);

  const resize = useCallback(
    (e: MouseEvent) => {
      if (isResizing) {
        let newSize;

        switch (position) {
          case "left":
            newSize = e.clientX;
            break;
          case "right":
            newSize = window.innerWidth - e.clientX;
            break;
          case "top":
            newSize = e.clientY;
            break;
          case "bottom":
            newSize = window.innerHeight - e.clientY;
            break;
        }

        // Re-calculate constraints on every mouse move for live responsiveness
        const minPixels = parseSizeToPixels(minSize, dimension);
        const maxPixels = parseSizeToPixels(maxSize, dimension);

        const constrainedSize = Math.max(
          minPixels,
          Math.min(newSize, maxPixels),
        );

        setSize(constrainedSize);
      }
    },
    [isResizing, minSize, maxSize, position, dimension],
  );

  useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);

    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);

  return { size, isResizing, startResizing };
}
