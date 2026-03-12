import { SortingState } from "@tanstack/react-table";

import { SortState } from "@/@types/tables.types";

export function mapSortingToApi(sorting: SortingState): SortState | undefined {
  if (!sorting.length) return undefined;

  const s = sorting[0];

  return {
    column: s.id,
    direction: s.desc ? "desc" : "asc",
  };
}
