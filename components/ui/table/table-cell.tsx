"use client";
import type {
  CellData,
  TableRowData,
  TableMetaLink,
  TableMetaStatusCustom,
  TableMetaStatusConfig,
  RedirectOptionType,
  LinkColorOptionType,
  TableCellRendererProps,
  TableMetaStatusKey,
  TableMetaStatusConfigColor,
} from "@/@types/tables.types";

import { flexRender, Column } from "@tanstack/react-table";
import { useTheme } from "next-themes";
import { memo, useMemo, ReactNode, type CSSProperties } from "react";
import cloneDeep from "lodash/cloneDeep";
import { Info, Check, RefreshCw, TriangleAlert } from "lucide-react";
import { Link } from "@heroui/react";

import { VALID_COLORS } from "@/@types/tables.types";
import { SubTable } from "@/components/ui/table/utils/sub-table";
import { JsonViewer } from "@/components/ui/table/utils/object-tree";
import { cn } from "@/utils/cn";
import { safeParseJSON } from "@/utils/object";
import { BaseCell } from "@/components/ui/table/base-cell";

const statusColorHexMap: TableMetaStatusConfigColor = {
  success: "#48b322", //#a2e328ff
  failed: "#e13030ff", //#ff4419ff
  warning: "#ea9800", //#fff023ff
  info: "#226ab3", //#64b2ffff
  default: "#808080", //#c3c3c3ff
};

const STATUS_ICON_MAP = (): Record<string, ReactNode> => {
  const { theme } = useTheme();
  const strokeRed = theme === "light" ? "ffe2e2ff" : "5d0202ff";
  const strokeBlue = theme === "light" ? "dfefffff" : "053f7aff";

  return {
    success: (
      <Check
        className="mt-0.5 group-hover:animate-bounce"
        size={12}
        strokeWidth={3}
      />
    ),
    failed: (
      <div className="relative flex">
        <p className="absolute">
          <TriangleAlert
            className="group-hover:animate-ping"
            fill="#e13030ff"
            size={16}
            stroke={`#${strokeRed}`}
            strokeWidth={2}
          />
        </p>
        <p className="relative">
          <TriangleAlert
            fill="#e13030ff"
            size={16}
            stroke={`#${strokeRed}`}
            strokeWidth={2}
          />
        </p>
      </div>
    ), //dark 5d0202ff, light ffe2e2ff
    warning: (
      <RefreshCw
        className="mt-0.5 group-hover:animate-spin"
        size={12}
        strokeWidth={3}
      />
    ),
    info: (
      <div className="relative flex">
        <p className="absolute">
          <Info
            className="group-hover:animate-ping"
            fill="#3574b3ff"
            size={16}
            stroke={`#${strokeBlue}`}
            strokeWidth={2}
          />
        </p>
        <p className="relative">
          <Info
            fill="#3574b3ff"
            size={16}
            stroke={`#${strokeBlue}`}
            strokeWidth={2}
          />
        </p>
      </div>
    ), // dark 053f7aff ,light dfefffff
    default: <Info fill="#808080" size={16} stroke="white" strokeWidth={2} />,
  };
};

// --- All Status Logic ---
function getStatus(
  statusColumn: (string | TableMetaStatusConfig)[] = [],
  row: TableRowData,
  colname: string = "",
  memoizedData: TableMetaStatusConfig | undefined,
) {
  if (statusColumn.includes(colname)) {
    let statusIcon: ReactNode = <></>;

    let statusHexCode: string = memoizedData
      ? (
          Object.keys(memoizedData) as Array<keyof TableMetaStatusConfig>
        ).reduce((accType: string, key: TableMetaStatusKey | "custom") => {
          const rowValue = row[colname] as string;

          if (rowValue) {
            if (
              key !== "custom" &&
              (memoizedData[key] as Array<string>)?.includes(
                rowValue.toLowerCase(),
              )
            ) {
              accType = statusColorHexMap[key] ?? "#808080";
              statusIcon = STATUS_ICON_MAP()[key];
            } else {
              if (
                memoizedData?.custom &&
                key === "custom" &&
                accType === "#808080"
              ) {
                accType = memoizedData.custom.reduce(
                  (accHex: string, item: TableMetaStatusCustom) => {
                    if (
                      item.column.includes(String(row[colname]).toLowerCase())
                    ) {
                      accHex = item.hex.slice(
                        0,
                        item.hex.startsWith("#") ? 7 : 6,
                      );
                    }

                    return accHex;
                  },
                  "#808080",
                );
              }
            }
          } else {
            return accType;
          }

          return accType;
        }, "#808080")
      : "#808080";

    if (!statusHexCode.startsWith("#")) {
      statusHexCode = `#${statusHexCode}000000`.slice(0, 7);
    }

    return {
      color: /^#[0-9A-F]{6}[0-9a-f]{0,2}$/i.test(statusHexCode)
        ? statusHexCode.slice(0, 7)
        : "#808080",
      icon: statusIcon,
    };
  } else {
    return {
      color: "#808080",
    };
  }
}

// This prevents the function from crashing if a user inputs regex symbols as a value.
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Helper: Retrieve values ​​from a row case-insensitively
// This is faster. Object.entries().filter() is huge.
function getRowValue(row: TableRowData, targetCol: string): string | undefined {
  // 1. Try pulling directly (fastest)
  if (row[targetCol] !== undefined) return String(row[targetCol]);

  // 2. If no key is found, loop through the key (slightly slower, but necessary).
  const targetLower = targetCol.toLowerCase();
  const foundKey = Object.keys(row).find(
    (k) => k.toLowerCase() === targetLower,
  );

  if (foundKey && row[foundKey] != null) {
    const val = row[foundKey];

    return typeof val === "object" ? JSON.stringify(val) : String(val);
  }

  return undefined; // No value found
}
// This function simply "loops through the matching Rule" and "returns the value of the property we want."
function resolveRuleValue(
  config: RedirectOptionType | LinkColorOptionType,
  row: TableRowData,
  defaultColName: string,
  targetKeyToReturn: string, // such as 'redirectOption' or 'colorOption'
): string | undefined {
  // Case 1: The config is a plain string (returns itself)
  if (typeof config === "string") {
    return config;
  }

  // Case 2: An array of Rules
  if (Array.isArray(config)) {
    // Use .find to stop immediately when it finds a match (better performance than looping to the end)
    const matchedRule = config.find((rule) => {
      if (!rule.value) return false;
      if (rule.value === "*") return true;

      // 1. Retrieve the value from the Row (using a faster helper)
      const colToCheck = (rule.colName || defaultColName).trim();
      const sourceVal = getRowValue(row, colToCheck);

      // 2. Prepare Match Logic (same as before, but trim off excess)
      const targetVal = String(rule.value).trim();
      const style = rule.style || "contain";
      const match = rule.match || "exac";

      // Regex Building... (Your original logic is OK)
      let pattern = escapeRegExp(targetVal);

      if (match === "phrase") pattern = `\\b${pattern}\\b`;

      let regexPrefix = "";
      let regexSuffix = "";

      if (style === "startWith") regexPrefix = "^";
      if (style === "endWith") regexSuffix = "$";
      if (style === "exac") {
        regexPrefix = "^";
        regexSuffix = "$";
      }

      const flags = match === "broad" ? "i" : "";

      try {
        // Create a Regex pattern
        const regex = new RegExp(
          `${regexPrefix}${pattern}${regexSuffix}`,
          flags,
        );

        if (sourceVal) {
          return regex.test(sourceVal);
        } else {
          return false;
        }
      } catch (e: unknown) {
        console.error("Error on Create a Regex pattern: ", e);

        return false;
      }
    });

    // If a rule matches, return the value of the desired key (e.g., 'external' or 'success')
    if (matchedRule) {
      // as any for easy access to dynamic keys
      return (matchedRule as any)[targetKeyToReturn];
    }
  }

  return undefined;
}

const getCommonPinningStyles = (
  column: Column<CellData>,
): React.CSSProperties => {
  const isPinned = column.getIsPinned();

  return {
    left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
    right: isPinned === "right" ? `${column.getAfter("right")}px` : undefined,
    position: isPinned ? "sticky" : "relative",
  };
};

// 3. Component: Use React.memo to optimize performance.
export const TableCellRenderer = memo(function TableCellRenderer({
  cell,
  row,
  isPinned,
  isLastLeftPinned,
  isFirstRightPinned,
  colname,
  config,
  // layout = "horizontal",
  // isOnHoverCol = false,
  parentRef,
}: TableCellRendererProps) {
  const memoizedConfig: TableMetaStatusConfig | undefined = useMemo(() => {
    const baseConfig: TableMetaStatusConfig | undefined =
      config?.status?.config;
    const newConfig: TableMetaStatusConfig | undefined = cloneDeep(baseConfig);

    if (newConfig) {
      // ---- STEP 1: Dealing specifically with 'custom' ----
      if (newConfig.custom && Array.isArray(newConfig.custom)) {
        newConfig.custom = newConfig.custom.map((obj) => ({
          hex: obj.hex.toLowerCase(),
          column: obj.column.map((item) => item.toLowerCase()),
        }));
      }

      // ---- STEP 2: Handle the remaining keys ('success', 'failed', etc.) ----
      const otherKeys: TableMetaStatusKey[] = [
        "success",
        "failed",
        "info",
        "warning",
      ];

      otherKeys.forEach((key: TableMetaStatusKey) => {
        const value = newConfig[key];

        if (value && Array.isArray(value)) {
          newConfig[key] = value.map((item) => String(item).toLowerCase());
        }
      });
    }

    return newConfig;
  }, [config?.status?.config]);

  // Re-calculate the pinning offset styles
  const pinningStyles = getCommonPinningStyles(cell.column);
  const isNotFirstPinned = !cell.column.getIsFirstColumn(isPinned);
  const isNotLastPinned = !cell.column.getIsLastColumn(isPinned);

  const children = getRowValue(row.original, colname);

  // --- Complex Status Cells Definition ---
  const statusColumn = Object.values(config?.status ?? {})
    .slice(1)
    .flat(2);
  // --- Complex Joined/Merged Cells Definition ---
  const isJoinedCol = (config?.joined || []).find(
    (joinedItem) => joinedItem.as === colname,
  );

  // --- Complex Object/Table Cells Definition ---
  const isTable = (config?.table || []).includes(colname);
  const isMultiMode = (config?.object || []).includes(colname);

  // --- Complex Link Cells Definition ---
  const isLink = (config?.link || []).filter((linkItem: TableMetaLink) =>
    linkItem.column.includes(colname),
  );

  // 1. Data Preparation Layer: Prepare the data before rendering
  const parsedData: CellData = useMemo(() => {
    if (isTable || isMultiMode) {
      return safeParseJSON(
        children
          ? typeof children === "object" &&
            (children as Object).hasOwnProperty("data")
            ? children["data" as keyof CellData]
            : children
          : undefined,
      );
    }

    return children;
  }, [cell, isTable, isMultiMode]);

  // --- Joined Column Logic ---
  if (isJoinedCol) {
    return (
      <td
        key={cell.id}
        className={cn(
          // Base Layout
          "px-3 py-2 text-sm dark:text-zinc-400 bg-white dark:bg-neutral-900",
          "!transition-colors !duration-300", // Using your ! requirement

          // Borders
          "border-zinc-100 dark:border-zinc-800 border-b-1",
          !isPinned && "border-r-1",

          // Pinning States & Z-Index
          isPinned && "z-54",
          isPinned === "left" && "border-r-1",
          isLastLeftPinned && "shadow-r-sm",
          isFirstRightPinned && "shadow-l-sm",

          // Middle Pinned Column Borders
          isPinned === "left" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-r-1",
          isPinned === "right" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-l-1",

          // Row Selection State
          row.getIsSelected() &&
            "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
        )}
        style={pinningStyles}
      >
        <table>
          <thead>
            <tr>
              <th
                key={`tbody-th-joined-${row.original._uuid}`}
                className="flex items-center px-3 py-2 text-zinc-700 dark:text-zinc-300 whitespace-nowrap"
                scope="row"
              >
                <div className="">
                  {(isJoinedCol.head || []).map((head: string) => {
                    return (
                      <div
                        key={`tbody-th-head-joined-${row.original._uuid}`}
                        className="text-base font-semibold"
                      >
                        {String(row.original[head])}
                      </div>
                    );
                  })}
                  {(isJoinedCol.sub || []).map((sub: string, subId: number) => {
                    return (
                      <div
                        key={`tbody-th-sub-joined-${row.original._uuid}_${subId}`}
                        className="font-normal text-zinc-600 dark:text-zinc-400"
                      >
                        {String(row.original[sub])}
                      </div>
                    );
                  })}
                </div>
              </th>
            </tr>
          </thead>
        </table>
      </td>
    );
  }

  // --- Status Chip Logic ---
  if (config?.status?.chip?.includes(colname)) {
    const chipConfig = getStatus(
      statusColumn,
      row.original,
      colname,
      memoizedConfig,
    );

    return (
      <td
        key={cell.id}
        className={cn(
          "group",
          // Base Layout
          "px-3 py-2 text-sm dark:text-zinc-400 bg-white dark:bg-neutral-900",
          "!transition-colors !duration-300", // Using your ! requirement

          // Borders
          "border-zinc-100 dark:border-zinc-800 border-b-1",
          !isPinned && "border-r-1",

          // Pinning States & Z-Index
          isPinned && "z-54",
          isPinned === "left" && "border-r-1",
          isLastLeftPinned && "shadow-r-sm",
          isFirstRightPinned && "shadow-l-sm",

          // Middle Pinned Column Borders
          isPinned === "left" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-r-1",
          isPinned === "right" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-l-1",

          // Row Selection State
          row.getIsSelected() &&
            "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
        )}
        style={
          {
            ...pinningStyles,
            "--chip-color": `${chipConfig.color}`,
            "--chip-bordercolor": `${chipConfig.color}77`,
          } as CSSProperties
        }
      >
        {row.original[colname] && (
          <div
            className={cn(
              "flex justify-center text-xs font-semibold",
              `text-[var(--chip-color)]`,
              "space-x-1",
            )}
          >
            <div className="flex border-1 border-[var(--chip-bordercolor)] rounded-full py-1 px-1.5 gap-2">
              {chipConfig?.icon}
              <p>{String(row.original[colname])}</p>
            </div>
          </div>
        )}
      </td>
    );
  }

  // --- Status Dot Logic ---
  if (config?.status?.dot?.includes(colname)) {
    const dotConfig = getStatus(
      statusColumn,
      row.original,
      colname,
      memoizedConfig,
    );

    return (
      <td
        key={cell.id}
        className={cn(
          // Base Layout
          "px-3 py-2 text-sm dark:text-zinc-400 bg-white dark:bg-neutral-900",
          "!transition-colors !duration-300", // Using your ! requirement

          // Borders
          "border-zinc-100 dark:border-zinc-800 border-b-1",
          !isPinned && "border-r-1",

          // Pinning States & Z-Index
          isPinned && "z-54",
          isPinned === "left" && "border-r-1",
          isLastLeftPinned && "shadow-r-sm",
          isFirstRightPinned && "shadow-l-sm",

          // Middle Pinned Column Borders
          isPinned === "left" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-r-1",
          isPinned === "right" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-l-1",

          // Row Selection State
          row.getIsSelected() &&
            "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
        )}
        style={pinningStyles}
      >
        {row.original[colname] && (
          <div
            className="flex justify-center"
            style={{ "--dot-color": dotConfig.color } as CSSProperties}
          >
            <div
              className={`h-2.5 w-2.5 rounded-full me-2 mt-1.5 bg-[var(--dot-color)]`}
            />
            <p className="text-sm">{String(row.original[colname])}</p>
          </div>
        )}
      </td>
    );
  }

  // --- Status Tag Logic ---
  if (config?.status?.tag?.includes(colname)) {
    const tagConfig = getStatus(
      statusColumn,
      row.original,
      colname,
      memoizedConfig,
    );

    // const dynamicStyles = {
    //     color: tagConfig.color,
    //     backgroundColor: `${tagConfig.color}33`,
    // };
    return (
      <td
        key={cell.id}
        className={cn(
          // Base Layout
          "px-3 py-2 text-sm text-center dark:text-zinc-400 bg-white dark:bg-neutral-900",
          "!transition-colors !duration-300", // Using your ! requirement

          // Borders
          "border-zinc-100 dark:border-zinc-800 border-b-1",
          !isPinned && "border-r-1",

          // Pinning States & Z-Index
          isPinned && "z-54",
          isPinned === "left" && "border-r-1",
          isLastLeftPinned && "shadow-r-sm",
          isFirstRightPinned && "shadow-l-sm",

          // Middle Pinned Column Borders
          isPinned === "left" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-r-1",
          isPinned === "right" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-l-1",

          // Row Selection State
          row.getIsSelected() &&
            "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
        )}
        style={
          {
            ...pinningStyles,
            "--tag-color": `${tagConfig.color}`,
            "--tag-bgcolor": `${tagConfig.color}33`,
          } as CSSProperties
        }
      >
        {row.original[colname] !== "" && (
          <div
            className={`p-1 px-2 rounded-sm font-semibold inline-block text-[var(--tag-color)] bg-[var(--tag-bgcolor)]`}
          >
            {String(row.original[colname])}
          </div>
        )}
      </td>
    );
  }

  if (isLink.length) {
    const linkConfig = isLink[0].config; // Extract for readability
    // 1. Compute Computed Values
    // Find the Redirect Option
    const redirectResult = resolveRuleValue(
      linkConfig?.redirect,
      row.original,
      colname,
      "redirectOption", // Key name in the configuration that stores external/internal values
    );

    // Find the Color Option
    const colorResult = resolveRuleValue(
      linkConfig?.color,
      row.original,
      colname,
      "colorOption", // Key name in the configuration that stores color values
    );

    // 2. Convert the result to the value the component expects
    const isExternalLink = redirectResult === "external";

    // Cast type safely as you intended
    const linkColor = (colorResult ||
      "primary") as (typeof VALID_COLORS)[number];

    return (
      <td
        key={cell.id}
        className={cn(
          // Base Layout
          "px-3 py-2 text-sm dark:text-zinc-400 bg-white dark:bg-neutral-900",
          "!transition-colors !duration-300", // Using your ! requirement

          // Borders
          "border-zinc-100 dark:border-zinc-800 border-b-1",
          !isPinned && "border-r-1",

          // Pinning States & Z-Index
          isPinned && "z-54",
          isPinned === "left" && "border-r-1",
          isLastLeftPinned && "shadow-r-sm",
          isFirstRightPinned && "shadow-l-sm",

          // Middle Pinned Column Borders
          isPinned === "left" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-r-1",
          isPinned === "right" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-l-1",

          // Row Selection State
          row.getIsSelected() &&
            "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
        )}
        style={pinningStyles}
      >
        <Link
          className={cn(
            "flex justify-center mx-2 after:rounded-sm",
            (!linkConfig?.style || linkConfig?.style === "plain") &&
              "hover:underline",
          )}
          color={linkColor}
          href={linkConfig.url}
          isBlock={linkConfig?.style && linkConfig?.style === "block"}
          isExternal={isExternalLink}
          showAnchorIcon={isExternalLink}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </Link>
      </td>
    );
  }

  // --- Complex Object/Table Logic ---
  if (isTable || isMultiMode) {
    // --- Case 2: MultiMode (JsonViewer) ---
    if (isMultiMode && parsedData) {
      return (
        <BaseCell
          key={cell.id}
          className={cn(
            !isPinned && "border-r-1",

            // Pinning States & Z-Index
            isPinned && "z-54",
            isPinned === "left" && "border-r-1",
            isLastLeftPinned && "shadow-r-sm",
            isFirstRightPinned && "shadow-l-sm",

            // Middle Pinned Column Borders
            isPinned === "left" &&
              isNotFirstPinned &&
              isNotLastPinned &&
              "border-r-1",
            isPinned === "right" &&
              isNotFirstPinned &&
              isNotLastPinned &&
              "border-l-1",

            // Row Selection State
            row.getIsSelected() &&
              "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
          )}
          style={pinningStyles}
        >
          <JsonViewer
            colname={colname}
            data={parsedData as CellData}
            rootRef={parentRef}
            rowId={row.original._uuid}
          />
        </BaseCell>
      );
    }

    // --- Case 3: Table Mode (SubTable) ---
    if (isTable && parsedData) {
      const maxDepth: number | null =
        isTable && children
          ? Number(children["max_depth" as keyof CellData])
          : null;

      return (
        <BaseCell
          key={cell.id}
          className={cn(
            !isPinned && "border-r-1",

            // Pinning States & Z-Index
            isPinned && "z-54",
            isPinned === "left" && "border-r-1",
            isLastLeftPinned && "shadow-r-sm",
            isFirstRightPinned && "shadow-l-sm",

            // Middle Pinned Column Borders
            isPinned === "left" &&
              isNotFirstPinned &&
              isNotLastPinned &&
              "border-r-1",
            isPinned === "right" &&
              isNotFirstPinned &&
              isNotLastPinned &&
              "border-l-1",

            // Row Selection State
            row.getIsSelected() &&
              "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
            "z-52 focus-within:z-52",
          )}
          style={pinningStyles}
        >
          <div className="w-full h-full min-h-[40px] min-w-[340px] p-4">
            <SubTable
              data={
                typeof parsedData === "object" ||
                parsedData.hasOwnProperty("max_depth")
                  ? parsedData["data" as keyof CellData]
                  : parsedData
              }
              maxDepth={maxDepth}
            />
          </div>
        </BaseCell>
      );
    }

    return (
      <BaseCell
        key={cell.id}
        className={cn(
          !isPinned && "border-r-1",

          // Pinning States & Z-Index
          isPinned && "z-54",
          isPinned === "left" && "border-r-1",
          isLastLeftPinned && "shadow-r-sm",
          isFirstRightPinned && "shadow-l-sm",

          // Middle Pinned Column Borders
          isPinned === "left" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-r-1",
          isPinned === "right" &&
            isNotFirstPinned &&
            isNotLastPinned &&
            "border-l-1",

          // Row Selection State
          row.getIsSelected() &&
            "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
        )}
        style={pinningStyles}
      >
        {/* Displays clear Fallback UI */}
        {parsedData === null ? null : "Invalid Data"}
      </BaseCell>
    );
  }

  return (
    <td
      key={cell.id}
      className={cn(
        // Base Layout
        "px-3 py-2 text-sm dark:text-zinc-400 bg-white dark:bg-neutral-900",
        "!transition-colors !duration-300", // Using your ! requirement

        // Borders
        "border-zinc-100 dark:border-zinc-800 border-b-1",
        !isPinned && "border-r-1",

        // Pinning States & Z-Index
        isPinned && "z-54",
        isPinned === "left" && "border-r-1",
        isLastLeftPinned && "shadow-r-sm",
        isFirstRightPinned && "shadow-l-sm",

        // Middle Pinned Column Borders
        isPinned === "left" &&
          isNotFirstPinned &&
          isNotLastPinned &&
          "border-r-1",
        isPinned === "right" &&
          isNotFirstPinned &&
          isNotLastPinned &&
          "border-l-1",

        // Row Selection State
        row.getIsSelected() &&
          "bg-blue-100 dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700",
      )}
      style={pinningStyles}
    >
      {/* This renders the actual content defined in your columnDef */}
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </td>
  );
});
