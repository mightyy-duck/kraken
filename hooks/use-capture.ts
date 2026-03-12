"use client";
import { useRef, useState, useCallback, RefObject } from "react";

// Adjust the import path to match your project structure
import { captureElement, type ExportFormat } from "@/utils/capture";

interface UseCaptureConfig {
  fileName?: string;
  extension?: ExportFormat;
  backgroundColor?: string | undefined;
  ref?: RefObject<HTMLTableElement | HTMLElement | HTMLDivElement | null>;
}

// overrideFileName?: string, overrideKind?: "jpeg" | "png" | "svg" & ExportFormat

export function useCapture({
  fileName = "captured",
  extension = "png",
  backgroundColor = undefined,
  ref,
}: UseCaptureConfig = {}) {
  // 1. Internal fallback ref (used if no external ref is provided)
  const internalRef = useRef<HTMLDivElement>(null);

  // 2. Decide which ref to use: The one passed in OR the internal one
  const activeRef = ref || internalRef;

  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // 2. Allow overrides when calling the function
  // This lets you generate "report-v1.png" then "report-v2.jpeg" without changing the hook props
  const capture = useCallback(
    async ({
      fileName: overrideFileName,
      extension: overrideExtension,
      backgroundColor: overrideBackgroundColor = undefined,
    }: UseCaptureConfig = {}) => {
      setIsCapturing(true);
      setError(null);

      try {
        if (!activeRef.current) {
          console.warn("Capture failed: ref is not attached to a DOM element.");

          return;
        }

        // Use the override if provided, otherwise fall back to the default hook config
        const finalName = overrideFileName || fileName;
        const finalExtension = overrideExtension || extension;
        const finalBackgroundColor = overrideBackgroundColor || backgroundColor;

        await captureElement(
          activeRef.current,
          finalName,
          finalExtension,
          finalBackgroundColor,
        );
      } catch (err) {
        // Safe error handling
        const e =
          err instanceof Error ? err : new Error("Unknown capture error");

        setError(e);
        console.error("Capture hook failed:", e);
      } finally {
        setIsCapturing(false);
      }
    },
    [fileName, extension],
  );

  return {
    captureRef: activeRef, // Returns the ref being used
    isCapturing,
    error,
    capture,
  };
}
