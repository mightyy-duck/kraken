import type { LucideIcon } from "lucide-react";

import { type ComponentType } from "react";

type IconProps = {
  size?: number;
  className?: string;
};

type IconType = LucideIcon | ComponentType<IconProps>;

export type TabOption = {
  value: string;
  title?: string;
  label: string;
  icon?: IconType;
  className?: string;
};

export type SwitchOption<T extends string = string> = {
  value: T;
  title?: string;
  icon: IconType;
};
