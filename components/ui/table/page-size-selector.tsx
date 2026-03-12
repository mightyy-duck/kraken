import { Select, SelectItem } from "@heroui/react";
import { PaginationState } from "@tanstack/react-table";
import { Dispatch, SetStateAction } from "react";

import { cn } from "@/utils/cn";

export default function RowsPerPageSelector({
  onPageSizeChange,
}: {
  onPageSizeChange: Dispatch<SetStateAction<PaginationState>> | undefined;
}) {
  const rowsOptions = [
    { label: "10", value: "10" },
    { label: "25", value: "25" },
    { label: "50", value: "50" },
    { label: "100", value: "100" },
  ];

  return (
    <div className="flex items-center gap-2">
      <Select
        aria-label="Rows per page"
        className="w-24"
        classNames={{
          trigger: [
            "border-zinc-200 dark:border-zinc-800", // Base state
            "bg-white dark:bg-zinc-950",
            "shadow-sm",
            "!transition-all !duration-300",

            // Unified Light Mode Cyan (Hover OR Open OR Focus)
            "data-[hover=true]:!border-teal-500",
            "data-[open=true]:!border-teal-500",
            "data-[focus=true]:!border-teal-500",

            // Unified Dark Mode Cyan (Hover OR Open OR Focus)
            "dark:data-[hover=true]:!border-cyan-600",
            "dark:data-[open=true]:!border-cyan-600",
            "dark:data-[focus=true]:!border-cyan-600",
          ],
          value:
            "group-data-[has-value=true]:text-zinc-600 dark:text-zinc-200 font-semibold",
          popoverContent:
            "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800",
        }}
        placeholder="10"
        size="sm"
        // disallowEmptySelection
        // selectedKeys={[/* YOUR_PAGE_SIZE_VARIABLE */]}
        variant="bordered"
        onSelectionChange={(pageSize) => {
          if (onPageSizeChange) {
            onPageSizeChange((prev) => ({
              ...prev,
              pageSize: Number(pageSize.currentKey),
            }));
          }
        }}
      >
        {rowsOptions.map((option) => (
          <SelectItem
            key={option.value}
            className={cn(
              // Base styles
              "relative flex items-center gap-2",
              "text-zinc-500 dark:text-zinc-300 !transition-all !duration-300",

              // LIGHT MODE: Hover & Focus
              "data-[hover=true]:!bg-teal-500/20 data-[hover=true]:!text-teal-500",
              "data-[focus=true]:!bg-teal-500/20 data-[focus=true]:!text-teal-500",

              // DARK MODE: Hover & Focus
              "dark:data-[hover=true]:!bg-cyan-900/40 dark:data-[hover=true]:!text-cyan-600",
              "dark:data-[focus=true]:!bg-cyan-900/40 dark:data-[focus=true]:!text-cyan-600",

              // Cursor
              "data-[hover=true]:cursor-pointer",
            )}
          >
            {option.label}
          </SelectItem>
        ))}
      </Select>

      <p className="text-tiny text-zinc-500 font-bold uppercase tracking-wider">
        Entries
      </p>
    </div>
  );
}
