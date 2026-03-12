import { type SidebarConfigProps } from "@/configs/sidebar";

export const sidebarConfigItem: SidebarConfigProps[] = [
  {
    title: "Docs",
    path: "docs",
    items: [
      {
        title: "Components",
        path: "components",
        items: [
          { path: "dialog", title: "Dialog" },
          { path: "else*", title: "Else" },
        ],
      },
    ],
  },
];
