import { RefObject, SetStateAction, Dispatch } from "react";
import { type LucideIcon } from "lucide-react";
import { type Column } from "@tanstack/react-table";

import { type ExportableRecordType } from "@/@types/tables.types";
// --- Configuration ---
export type SizeVariant = {
  container: string;
  width: string;
  iconSize: number;
  iconStroke: number;
  buttonSize: string;
};

export type Size = "XS" | "S" | "M" | "L";

export const SizeVariants: Record<Size, SizeVariant> = {
  XS: {
    container: "h-6",
    width: "w-6",
    iconSize: 14,
    iconStroke: 2,
    buttonSize: "h-6 w-6",
  },
  S: {
    container: "h-8",
    width: "w-8",
    iconSize: 16,
    iconStroke: 2.5,
    buttonSize: "h-8 w-8",
  },
  M: {
    container: "h-10",
    width: "w-10",
    iconSize: 20,
    iconStroke: 2,
    buttonSize: "h-10 w-10",
  },
  L: {
    container: "h-12",
    width: "w-12",
    iconSize: 24,
    iconStroke: 2,
    buttonSize: "h-12 w-12",
  },
};

// --- Filter ---
export type FilterItem = {
  id: string;
  column: string;
  operator: string;
  value: string;
  logic: string;
};

export interface FilterControllerProps {
  size?: Size;
  expanded?: boolean;
  onFilterChange?: (filters: FilterItem[]) => void;
}

// --- Export ---

export interface ColumnItemProps {
  name: string;
  icon: LucideIcon;
}

export interface ColumnSettingControllerProps {
  target: RefObject<HTMLTableElement | null>;
  column: Column<any, any>;
  size?: Size;
  expanded?: boolean;
  onSelectionChange?: (selected: ColumnItemProps[]) => void;
}

export interface ExportControllerProps {
  target: RefObject<HTMLTableElement | null>;
  record: (ExportableRecordType | unknown)[];
  size?: Size;
  expanded?: boolean;
  onSelectionChange?: (selected: ColumnItemProps[]) => void;
}

// --- Column ---

export interface ColumnControllerProps {
  size?: Size;
  expanded?: boolean;
  columns: Set<string>;
  hidden: Set<string>;
  defaultHidden: Set<string>;
  setHiddenAction: Dispatch<SetStateAction<Set<string>>>;
  onChangeAction?: () => void;
}
