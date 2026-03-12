import { useState } from "react";
import { SortingState } from "@tanstack/react-table";

export function useUserTable() {
  const [sorting, setSorting] = useState<SortingState>([]);

  return {
    sorting,
    setSorting,
  };
}
