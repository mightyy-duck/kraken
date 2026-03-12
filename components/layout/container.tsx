"use client";
import { AnimatePresence } from "framer-motion";
import { useState, useEffect, ReactNode } from "react";
import Cookies from "js-cookie";

import { cn } from "@/utils/cn";
import { type DrawerPosition } from "@/hooks/use-resizable";
import { ResizableDrawer } from "@/components/layout/resizable-drawer";
import { Navbar } from "@/components/layout/navbar";
import { SIDEBAR_CONFIG } from "@/configs/sidebar";
import SidebarContent from "@/components/layout/sidebar";

const COOKIE_NAME = "sidebar_state";

type DrawerStateProps = {
  isOpen: boolean;
  position: DrawerPosition;
};

export default function Container({ children }: { children: ReactNode }) {
  const [drawerState, setDrawerState] = useState<DrawerStateProps>({
    isOpen: false,
    position: "left",
  });
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    const saved = Cookies.get(COOKIE_NAME);

    if (saved) {
      setDrawerState(JSON.parse(saved));
    }
    setIsMounted(true);
  }, []);

  // 2. Sync Cookie
  useEffect(() => {
    if (isMounted) {
      Cookies.set(COOKIE_NAME, JSON.stringify(drawerState), { expires: 365 });
    }
  }, [drawerState, isMounted]);

  return (
    <ResizableDrawer
      isOpen={drawerState.isOpen}
      leftPanel={<SidebarContent config={SIDEBAR_CONFIG} />}
      maxSize={"50%"}
      position={drawerState.position}
      onCloseAction={() => setDrawerState({ ...drawerState, isOpen: false })}
    >
      <div
        className={cn(
          "relative h-screen w-full overflow-hidden", // Added relative and overflow-hidden for absolute children
          // Removed dynamic bg style from here to avoid conflicts with animation
        )}
      >
        {/* Background Image Layer */}
        <AnimatePresence mode="popLayout">
          <div className="relative z-10 flex flex-col h-full">
            <Navbar
              isOpen={drawerState.isOpen}
              onToggleAction={() =>
                setDrawerState((prev) => ({ ...prev, isOpen: !prev.isOpen }))
              }
            />

            {children}
          </div>
        </AnimatePresence>
      </div>
    </ResizableDrawer>
  );
}
