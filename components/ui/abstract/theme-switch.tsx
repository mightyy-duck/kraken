"use client";

import { FC } from "react";
import { VisuallyHidden } from "@react-aria/visually-hidden";
import { SwitchProps, useSwitch } from "@heroui/react";
import { useTheme } from "next-themes";
import { useIsSSR } from "@react-aria/ssr";
import { motion } from "framer-motion";

import { cn } from "@/utils/cn";
import { SunFilledIcon, MoonFilledIcon } from "@/components/ui/abstract/icons";

export interface ThemeSwitchProps {
  className?: string;
  classNames?: SwitchProps["classNames"];
}

export const ThemeSwitchContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <motion.div
      className="relative group flex items-center"
      whileHover={{ scale: 1.1 }}
    >
      {/* Main Container */}
      <div
        className="relative flex items-center justify-center p-1
        bg-zinc-200 dark:bg-zinc-800 
        text-zinc-600 dark:text-zinc-400
        rounded-full shadow-sm hover:shadow-md
        border border-zinc-300 dark:border-zinc-700
        transition-all duration-300 ease-out
        cursor-pointer"
      >
        {children}
      </div>
    </motion.div>
  );
};

export const ThemeSwitch: FC<ThemeSwitchProps> = ({
  className,
  classNames,
}) => {
  const { theme, setTheme } = useTheme();
  const isSSR = useIsSSR();

  const onChange = () => {
    theme === "light" ? setTheme("dark") : setTheme("light");
  };

  const {
    Component,
    slots,
    isSelected,
    getBaseProps,
    getInputProps,
    getWrapperProps,
  } = useSwitch({
    isSelected: theme === "light" || isSSR,
    "aria-label": `Switch to ${theme === "light" || isSSR ? "dark" : "light"} mode`,
    onChange,
  });

  return (
    <Component
      {...getBaseProps({
        className: cn(
          "group px-px transition-opacity opacity-80 hover:opacity-100 group-hover:opacity-100 cursor-pointer",
          className,
          classNames?.base,
        ),
      })}
    >
      <VisuallyHidden>
        <input {...getInputProps()} />
      </VisuallyHidden>
      <div
        {...getWrapperProps()}
        className={slots.wrapper({
          class: cn(
            [
              "w-auto h-auto",
              "bg-transparent",
              "rounded-lg",
              "flex items-center justify-center",
              "group-data-[selected=true]:bg-transparent",
              "!text-default-500",
              "pt-px",
              "px-0",
              "mx-0",
            ],
            classNames?.wrapper,
          ),
        })}
      >
        {!isSelected || isSSR ? (
          <SunFilledIcon size={22} />
        ) : (
          <MoonFilledIcon size={22} />
        )}
      </div>
    </Component>
  );
};
