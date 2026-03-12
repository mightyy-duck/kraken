"use client";
import NextLink from "next/link";
import { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu } from "lucide-react";
import { Navbar as HeroUINavbar, NavbarContent } from "@heroui/navbar";
import { GripHorizontalIcon } from "lucide-react";

import { useResizable, type DrawerPosition } from "@/hooks/use-resizable";
import { cn } from "@/utils/cn";
import { Logo } from "@/components/ui/abstract/icons";

interface ResizableDrawerProps {
  isOpen: boolean;
  onCloseAction: () => void;
  backdrop?: "blur" | "transparent" | "opaque" | undefined;
  position?: DrawerPosition;
  initialSize?: number;
  minSize?: number | string;
  maxSize?: number | string;
  leftPanel?: ReactNode;
  children?: ReactNode;
}

export function ResizableDrawer({
  isOpen,
  onCloseAction,
  children,
  position = "right",
  initialSize,
  minSize,
  maxSize,
  leftPanel,
}: ResizableDrawerProps) {
  const { size, isResizing, startResizing } = useResizable({
    initialSize,
    minSize,
    maxSize,
    position,
  });

  const isVertical = position === "top" || position === "bottom";
  const dimension = isVertical ? "height" : "width";
  const panelVariants = {
    open: {
      [dimension]: size,
      opacity: 1,
    },
    closed: {
      [dimension]: 0,
      opacity: 0,
    },
  };
  const ResizeHandler = (
    <div
      className={cn(
        "absolute group z-10",
        isVertical
          ? "h-2.5 w-full cursor-row-resize"
          : "w-3 h-full cursor-col-resize",
        position === "top" && "bottom-0 -mb-1.5",
        position === "bottom" && "top-0 -mt-1.5",
        position === "left" && "right-0 -mr-1.5",
        position === "right" && "-left-1.5",
      )}
      role="none"
      onMouseDown={startResizing}
    >
      <div
        className={cn(
          "group",
          "flex items-center justify-center",
          "mx-auto my-auto bg-transparent",
          "transition-colors duration-100",
          !isVertical && "group-hover:bg-blue-500 active:bg-blue-500",
          isVertical ? "h-[0px] w-full" : "w-[1px] h-full",
          position === "bottom" ? "pt-0.5" : "",
        )}
      >
        <div
          className={cn(
            "bg-white dark:bg-blue-200 text-zinc-400 dark:text-zinc-500 ",
            "z-10 flex items-center justify-center rounded-xs border",
            "group-hover:text-blue-500 active:text-blue-500",
            "dark:group-hover:text-blue-500 dark:active:text-blue-500",
            ["top", "bottom"].includes(position) && "mt-2 h-2 w-6",
            ["left", "right"].includes(position) && "h-6 w-2",
          )}
        >
          <GripHorizontalIcon size={12} />
        </div>
      </div>
    </div>
  );
  const PanelContent = (
    <>
      <HeroUINavbar
        className="p-1 shadow-sm dark:shadow-zinc-900 h-12 bg-zinc-100 dark:bg-zinc-900"
        maxWidth="full"
        position="sticky"
      >
        <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
          <NextLink className="flex justify-start items-center gap-1" href="/">
            <Logo size={18} />
          </NextLink>
        </NavbarContent>
        <NavbarContent justify="end">
          <button
            className="cursor-pointer bg-zinc-200/70 hover:bg-zinc-300 dark:bg-zinc-800/80 dark:hover:bg-cyan-900 h-1/2 px-2 rounded"
            onClick={() => onCloseAction()}
          >
            <Menu size={16} />
          </button>
        </NavbarContent>
      </HeroUINavbar>
      <div
        aria-label="side-bar-content"
        className={cn("dark:bg-zinc-950", "flex-grow overflow-auto p-2")}
      >
        {leftPanel}
      </div>
    </>
  );

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-50 flex",
          isVertical ? "flex-col" : "flex-row",
        )}
      >
        {(position === "right" || position === "bottom") && (
          <div className="flex-1 overflow-auto bg-amber-100">
            {children}open right/bottom
          </div>
        )}

        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="resizable-panel"
              animate="open"
              className={cn(
                `flex flex-col dark:bg-zinc-900 relative`,
                isVertical ? "w-full" : "h-full",
                "overflow-hidden",
                position === "top" && "border-b-1",
                position === "bottom" && "border-t-1",
                position === "left" && "border-r-1",
                position === "right" && "border-l-1",
                isResizing
                  ? "border-blue-500"
                  : "border-zinc-300 dark:border-zinc-700",
                isResizing
                  ? (isVertical ? "cursor-row-resize" : "cursor-col-resize") +
                      " select-none"
                  : "",
              )}
              exit="closed"
              initial="closed"
              transition={{
                [dimension]: { duration: 0.3, ease: "circOut" },
                opacity: { duration: 0.2 },
              }}
              variants={panelVariants}
            >
              {ResizeHandler}
              {PanelContent}
            </motion.div>
          )}
        </AnimatePresence>

        {(position === "left" || position === "top") && (
          <div className="flex-1 overflow-auto">{children}</div>
        )}
      </div>
    </>
  );
}
