export function omit<T extends object, K extends keyof T>(
  obj: T,
  keys: K[],
): Omit<T, K> {
  const result = { ...obj };

  for (const key of keys) {
    delete result[key];
  }

  return result;
}

export const safeParseJSON = <T>(data: unknown): T | string | null => {
  if (data === null || data === undefined) return null;

  // If it's already an Object/Array, return it directly
  if (typeof data === "object") return data as T;

  // Try parsing if it's a String
  if (typeof data === "string") {
    if (data.trim() === "") return null; // Empty String
    if (!data.split("").some((ch: string) => ch === "[" || ch === "{")) {
      return data;
    }
    try {
      return JSON.parse(data) as T;
    } catch (error) {
      console.warn("Failed to parse cell data:", { error, data });

      return null; // Parsing failed, return null (or return the raw string depending on the design)
    }
  }

  return null;
};

export const isEmptyData = (data: any): boolean => {
  if (data === null || data === undefined) return true;
  if (Array.isArray(data) && data.length === 0) return true;
  if (typeof data === "object" && Object.keys(data).length === 0) return true;

  return false;
};
