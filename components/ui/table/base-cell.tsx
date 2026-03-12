// components/Table/BaseCell.tsx
import { cn } from "@heroui/react";

interface BaseCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
  isActive?: boolean;
}

export const BaseCell = ({ children, className, ...props }: BaseCellProps) => {
  return (
    <td
      className={cn(
        // Base Layout
        "px-3 py-2 text-sm dark:text-zinc-400 bg-white dark:bg-neutral-900",
        "!transition-colors !duration-300", // Using your ! requirement

        // Borders
        "border-zinc-100 dark:border-zinc-800 border-b-1",
        className, // Overriding the class is allowed if necessary.
      )}
      {...props}
    >
      {children}
    </td>
  );
};
