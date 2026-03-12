// types/menu.ts
import type { ForwardRefExoticComponent, RefAttributes } from "react";

import { type LucideProps } from "lucide-react";

export type ColConfigType = {
  id: string;
  label: string;
  icon: ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
  >;
  value?: string;
  separator?: boolean;
  group?: string;
};
