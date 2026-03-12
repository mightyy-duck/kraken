import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * function cn (Conditional & Merge)
 * handle with conditions class and solve issue of Tailwind class conflict
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
