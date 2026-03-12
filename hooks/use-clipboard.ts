"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface UseClipboardOptions {
  /** Time in ms to reset the copied state. Default: 2000 */
  timeout?: number;
}

export type ClipboardInput = string | number | object | null | undefined;

/**
 * Enterprise-level clipboard hook for Next.js 14.
 * Features: Fallback support, automatic cleanup, and input normalization.
 */
export const useClipboard = ({ timeout = 2000 }: UseClipboardOptions = {}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Clean up timer on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSuccess = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    setCopied(true);
    timerRef.current = setTimeout(() => {
      setCopied(false);
    }, timeout);
  }, [timeout]);

  const copy = useCallback(
    async (value: ClipboardInput) => {
      if (
        value === null ||
        value === undefined ||
        typeof window === "undefined"
      ) {
        return false;
      }

      // Normalize input: Objects to JSON, others to String
      const textToCopy =
        typeof value === "object"
          ? JSON.stringify(value, null, 2)
          : String(value);

      // 1. Modern API (Async)
      if (navigator?.clipboard?.writeText && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(textToCopy);
          handleSuccess();

          return true;
        } catch (err) {
          console.warn(
            "Modern Clipboard API failed, attempting fallback.",
            err,
          );
        }
      }

      // 2. Old School Fallback (Sync)
      try {
        const textArea = document.createElement("textarea");

        textArea.value = textToCopy;

        // Ensure it's not visible or causing scroll jumps
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "0";
        textArea.setAttribute("readonly", ""); // Prevent mobile keyboard from popping up

        document.body.appendChild(textArea);
        textArea.select();
        textArea.setSelectionRange(0, 99999); // For mobile devices

        const successful = document.execCommand("copy");

        document.body.removeChild(textArea);

        if (successful) {
          handleSuccess();

          return true;
        }
      } catch (err) {
        console.error("Unable to copy to clipboard", err);
      }

      return false;
    },
    [handleSuccess],
  );

  return { copy, copied };
};
