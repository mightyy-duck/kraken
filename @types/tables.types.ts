import type { LucideIcon } from "lucide-react";

import { Cell, Row, type ColumnPinningPosition } from "@tanstack/react-table";
import {
  ReactNode,
  RefObject,
  Dispatch,
  SetStateAction,
  type ComponentType,
} from "react";
import { type PaginationState, type SortingState } from "@tanstack/react-table";

type IconProps = {
  size?: number;
  className?: string;
};

type IconType = LucideIcon | ComponentType<IconProps>;

/**
 * Defines the data types allowed within a table cell.
 * (Includes ReactNode to allow rendering components directly in the table).
 */
export type CellData =
  | ReactNode
  | string
  | number
  | boolean
  | null
  | CellData[]
  | { [key: string]: CellData };

export type ColConfigType = {
  id: string;
  label: string;
  icon: IconType;
  value?: string;
  separator?: boolean;
  group?: string;
};

/**
 * Data structure for a single row.
 * Using an interface makes it easier to extend.
 * Uses an index signature to support dynamic/undefined column names.
 */

export interface ExportableRecordType {
  [key: string]: CellData;
}

export interface TableRowData {
  _uuid: string; // Internal ID for state management (e.g., selection)
  [key: string]: CellData;
}

// --- Types for Meta: Status ---

/**
 * Standard status types.
 */
export type TableMetaStatusKey =
  | "success"
  | "failed"
  | "info"
  | "warning"
  | "default";

/**
 * Structure for defining a 'custom' status.
 */
export interface TableMetaStatusCustom {
  column: string[];
  hex: string;
}

/**
 * Status configuration:
 * - Uses Partial<Record<...>> for standard statuses (success, failed, etc.)
 * so we don't have to declare each key individually.
 * - Uses 'custom' for special colors.
 */

export type TableMetaStatusKeyOptional = {
  custom?: TableMetaStatusCustom[];
};

export type TableMetaStatusConfig = Partial<
  Record<TableMetaStatusKey, string[]>
> &
  TableMetaStatusKeyOptional;
export type TableMetaStatusConfigColor = Partial<
  Record<TableMetaStatusKey, string>
> &
  TableMetaStatusKeyOptional;
// --- Types for Meta: Others ---

/**
 * Structure for joined columns.
 */
export interface TableMetaJoined {
  head?: string[];
  sub?: string[];
  as?: string;
}

export type SubTableConfigProps = {
  data: CellData;
  max_depth?: number;
};

/**
 * Structure for link columns.
 */
// 1. Define the valid values in a READ-ONLY array (Runtime)
export const VALID_REDIRECTS = ["external", "internal", "window"] as const;
export const VALID_COLORS = [
  "success",
  "warning",
  "foreground",
  "primary",
  "secondary",
  "danger",
] as const;

// 2. Extract the Type from that array (Compile Time)
// This automatically becomes: 'external' | 'internal' | 'window'
export type RedirectType = (typeof VALID_REDIRECTS)[number] | undefined;
export type LinkColorType = (typeof VALID_COLORS)[number] | undefined;
// 2. Define Types for clarity
type MatchedRule = Partial<{
  colName?: string;
  value: string | number;
  style?: "exac" | "startWith" | "endWith" | "contain";
  match?: "exac" | "broad" | "phrase";
  redirectOption?: RedirectType;
  colorOption?: LinkColorType;
}>;

export type RedirectOptionType = RedirectType | MatchedRule[];
export type LinkColorOptionType = LinkColorType | MatchedRule[];

export interface TableMetaLinkConfig {
  url: string;
  method?: "GET" | "PUT" | "POST" | "PATCH" | "DELETE" | "OPTIONS";
  // Fix: Allows any headers (Auth, Custom headers, etc)
  headers?: Record<string, string>;
  body?: string;
  redirect?: RedirectOptionType;
  color?: LinkColorOptionType;
  style?: "block" | "plain";
  [key: string]: any;
}

export interface TableMetaLink {
  column: string | string[];
  config: TableMetaLinkConfig;
}

/**
 * Possible values for text alignment.
 */
export type Alignment = "start" | "center" | "end";

/**
 * Column alignment settings.
 * (Refinement) Maps alignment type (key) to an array of column names (value).
 * Use Partial<...> to make keys ("start", "center", "end") optional.
 * @example { "center": ["id", "name"], "end": ["age"] }
 */
export type ColumnAlignments = Partial<Record<Alignment, string[]>>;

// --- Main Meta Structure ---

/**
 * (Refinement) Meta structure for controlling table display logic.
 * (Formerly TableMetaStruct)
 */

interface Sortable {
  col: string;
  order: SortDirection;
}
export interface TableMeta {
  pagination?: boolean;
  sortable?: (Sortable | string)[];

  /** (Refinement) Text alignment for each column. */
  align?: ColumnAlignments;

  /** List of columns to hide. */
  hidden?: string[];

  /** Configuration for status rendering (dot, tag, chip). */
  status?: {
    config?: TableMetaStatusConfig;
    dot?: string[]; // List of columns to display as dot
    tag?: string[]; // List of columns to display as tag
    chip?: string[]; // List of columns to display as chip
  };

  /** Configuration for joined columns. */
  joined?: TableMetaJoined[];

  /** List of columns that are objects (for special rendering). */
  object?: string[];

  /** List of columns that are tables (for special rendering). */
  table?: string[];

  link?: TableMetaLink[];
}

// --- Main Structure and Props ---

/**
 * (Refinement) Props for the <Table /> component.
 * (Formerly TableStruct)
 */

export type TableLayoutTypes = "horizontal" | "vertical";

export interface ReportProps {
  // --- Data & Schema ---
  columns: string[]; // Renamed to plural for clarity
  rows: TableRowData[]; // Renamed from 'data' to 'rows' to be more specific

  // --- Configuration/UI ---
  selectable?: boolean; // Renamed from 'isSelect' (Standard boolean naming)
  layout?: TableLayoutTypes;

  // --- Features/Logic ---
  config?: TableMeta; // Renamed 'meta' to 'config' to sound less abstract
  meta: RecordMeta;
}

type RecordMeta = {
  total: number;
  filtered: number;
  pageCount: number;
};

interface TableState {
  pagination: PaginationState;
  sorting: SortingState;
  searchTerm: string;
  isFetching: boolean;
  selectable?: boolean;
  defaultHidden?: Record<string, boolean>;
}

interface TableActions {
  onPaginationChange: Dispatch<SetStateAction<PaginationState>> | undefined;
  onSortingChange: Dispatch<SetStateAction<SortingState>> | undefined;
  onSearchChange: Dispatch<SetStateAction<string>> | undefined;
}

export interface TableProps {
  // --- Data & Schema ---
  columns: string[] | undefined; // Renamed to plural for clarity
  rows: TableRowData[]; // Renamed from 'data' to 'rows' to be more specific
  layout?: TableLayoutTypes;
  // --- Features/Logic ---
  config?: TableMeta; // Renamed 'meta' to 'config' to sound less abstract
  state: TableState;
  action: TableActions;
  meta: RecordMeta;
}

/**
 * Props for a custom cell renderer component.
 */
export interface TableCellRendererProps {
  cell: Cell<CellData, TableRowData>;
  isPinned: ColumnPinningPosition;
  isLastLeftPinned: boolean;
  isFirstRightPinned: boolean;

  row: Row<TableRowData>;
  colname: string;
  config?: TableMeta;
  layout?: TableLayoutTypes;
  isOnHoverCol?: boolean;
  parentRef?: RefObject<HTMLDivElement | null>;
}

/**
 * (Refinement) Color map for various statuses.
 * (Formerly statusColorType)
 */
export type StatusColors = Record<
  "success" | "failed" | "warning" | "info" | "default",
  string
>;

export type FilterOperator = {
  value: string;
  label: string;
};

export type SortDirection = "asc" | "desc";

export interface SortState {
  column: string;
  direction: SortDirection;
}

export interface PageQuery {
  page: number;
  pageSize: number;
  sort?: SortState;
}

export type Order = "asc" | "desc";

export interface FindManyArgs<T> {
  orderBy?: Partial<Record<keyof T, Order>>;
  take?: number;
  skip?: number;
}
