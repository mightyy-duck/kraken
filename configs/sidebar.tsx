"use client";
import { ReactNode } from "react";
import {
  ArrowUpWideNarrow,
  Cog,
  Columns3,
  Construction,
  Database,
  FishingHook,
  Focus,
  Home,
  LayoutTemplate,
  UserKey,
  MessageSquareWarning,
  PanelRightClose,
  Rows3,
  Terminal,
  TestTubeDiagonal,
  Unplug,
  User,
  Zap,
  Youtube,
} from "lucide-react";

// experimental
export type ConfigASProps = "section" | "menu" | "submenu";
export type ConfigProps = {
  title: string;
  as: ConfigASProps;
  icon?: string;
  path: string;
  description?: string;
  template?: "";
  config: {};
  item?: ConfigProps[];
};

//-----------------------------------
// Unified Type System
export type SidebarItem = {
  path: string;
  title: string;
  icon?: ReactNode;
  bullet?: boolean;
  items?: SidebarItem[]; // Recursive!
};

export type SidebarConfigProps = SidebarItem;

export const SIDEBAR_CONFIG: SidebarConfigProps[] = [
  {
    title: "Main",
    path: "",
    items: [
      { path: "", icon: <Home size={18} />, title: "Home" },
      { path: "profile", icon: <User size={18} />, title: "Profile" },
    ],
  },
  {
    title: "Development",
    path: "development",
    items: [
      {
        title: "Report",
        icon: <Construction size={18} />,
        path: "report",
        items: [
          { path: "htable", icon: <Columns3 size={16} />, title: "H-Table" },
          { path: "vtable", icon: <Rows3 size={16} />, title: "V-Table" },
          {
            title: "Report2",
            icon: <Construction size={18} />,
            path: "report2",
            items: [
              {
                path: "htable2",
                icon: <Columns3 size={16} />,
                title: "H-Table2",
              },
              { path: "vtable2", icon: <Rows3 size={16} />, title: "V-Table2" },
            ],
          },
        ],
      },
      {
        title: "Lab",
        icon: <TestTubeDiagonal size={18} />,
        path: "test",
        items: [
          { path: "capture", icon: <Focus size={16} />, title: "Capture" },
          {
            path: "connection",
            icon: <Unplug size={16} />,
            title: "Connection",
          },
          { path: "debounce", icon: <Zap size={16} />, title: "Debounce" },
          {
            path: "session-compare",
            icon: <UserKey size={16} />,
            title: "SessionCompare",
          },
          {
            path: "hooks",
            icon: <FishingHook size={16} />,
            title: "Hooks",
          },
          {
            path: "page",
            icon: <LayoutTemplate size={16} />,
            title: "Page",
          },

          {
            path: "setting-panel",
            icon: <Cog size={16} />,
            title: "Setting Panel",
          },

          {
            path: "sidebar",
            icon: <PanelRightClose size={16} />,
            title: "Sidebar",
          },
          {
            path: "sorting-table",
            icon: <ArrowUpWideNarrow size={16} />,
            title: "Sorting Table",
          },
        ],
      },
      {
        title: "Management",
        icon: <Terminal size={18} />,
        path: "management",
        items: [
          {
            path: "api",
            icon: <MessageSquareWarning size={16} />,
            title: "API Logs",
          },
          { path: "schema", icon: <Database size={16} />, title: "Schema" },
        ],
      },
    ],
  },

  {
    title: "Tools",
    path: "tools",
    items: [ {
            path: "ytdl",
            icon: <Youtube size={16} />,
            title: "YTDL",
          },],
  },
];
