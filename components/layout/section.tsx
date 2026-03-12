"use client";
import Link from "next/link";
import {
  useState,
  ReactNode,
  Dispatch,
  SetStateAction,
  useEffect,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

// Import 'next/link' has been removed as it was causing an error.
import { cn } from "@/utils/cn";

interface CollapsibleProps {
  className?: string;
  id: string;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  isOpenDefault?: boolean;
  hasActive?: boolean;
  onToggleAction: Dispatch<SetStateAction<Set<string>>>;
}

interface SectionProps {
  isActive?: boolean;
  className?: string;
  href?: string;
  isButton?: boolean;
  onClickAction?: () => void;
  icon?: ReactNode;
  text: string;
}

export function CollapsibleSection({
  hasActive = false,
  isOpenDefault = false,
  onToggleAction,
  id,
  title,
  icon,
  children,
  className = "text-zinc-700 hover:bg-zinc-300 dark:text-zinc-200 dark:hover:bg-zinc-800 ease-in-out !duration-300",
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useState(isOpenDefault);

  useEffect(() => {
    if (isOpenDefault) setIsOpen(true);
  }, [isOpenDefault]);

  // Variants for the panel animation
  const panelVariants = {
    open: {
      height: "auto",
      opacity: 1,
      transition: { duration: 0.2, ease: "easeOut" },
    },
    collapsed: {
      height: 0,
      opacity: 0,
      transition: { duration: 0.2, ease: "easeIn" },
    },
  };

  return (
    <div>
      {/* 1.1 Button to toggle open/close */}
      <button
        className={cn(
          "cursor-pointer flex w-full items-center justify-between rounded-lg p-2 text-sm font-medium transition-colors !duration-100 ease-out",
          className,
        )}
        onClick={() => {
          setIsOpen(!isOpen);
          onToggleAction((prev) => {
            // 1. Create a new Set from the previous one (to trigger React re-render)
            const next = new Set(prev);

            // 2. Logic to Add or Remove (Toggle)
            if (next.has(id)) {
              next.delete(id);
            } else {
              next.add(id);
            }

            return next; // Return the new instance
          });
        }}
      >
        <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
          {icon}
          <span>{title}</span>
        </div>
        {/* 1.2 Rotatable arrow icon */}
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={18} />
        </motion.div>
      </button>

      {/* 1.3 Sub-menu content to be animated */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="content"
            animate="open"
            className="overflow-hidden" // Very important! for animating height
            exit="collapsed"
            initial="collapsed"
            variants={panelVariants}
          >
            {/* Add pl- (padding-left) to indent it as a submenu */}
            <div
              className={cn(
                "ml-6 mt-1 flex flex-col gap-1 pl-3 border-l",
                hasActive
                  ? "border-cyan-200 dark:border-cyan-700"
                  : "border-zinc-200 dark:border-zinc-700",
              )}
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SectionItem({
  onClickAction: clickCallback,
  isActive,
  href,
  icon,
  text,
  className,
  isButton = false,
}: SectionProps) {
  /** * URL Normalization: Prevents nested path accumulation
   * by ensuring the href is always treated as an absolute path.
   */
  const safeHref = href?.startsWith("/") ? href : `/${href}`;

  if (isButton) {
    return (
      <div
        className={cn(
          "hover:cursor-pointer",
          "flex items-center gap-2 rounded-lg p-2 text-sm transition-all duration-200",
          "font-medium text-zinc-500 hover:bg-zinc-200 dark:text-zinc-200 dark:hover:bg-zinc-700 !duration-150",
          className,
        )}
        role="none"
        onClick={clickCallback}
      >
        {icon && <span className="flex-shrink-0">{icon}</span>}
        <span className="truncate">{text}</span>
      </div>
    );
  }

  return (
    <Link
      className={cn(
        "flex items-center gap-2 rounded-lg p-2 text-sm transition-all duration-200",
        isActive
          ? "bg-teal-500 text-white font-bold dark:bg-cyan-600"
          : "font-medium text-zinc-500 hover:bg-zinc-200 dark:text-zinc-500 dark:hover:bg-zinc-700 !duration-150",
        className,
      )}
      href={safeHref}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span className="truncate">{text}</span>
    </Link>
  );
}
