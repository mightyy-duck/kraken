// import type { ColConfigType, FilterOperator } from "@/types/tables.types";

// import {
//   ArrowUp,
//   ArrowDown,
//   PanelLeftClose,
//   PanelRightClose,
//   Filter,
//   EyeOff,
//   Settings,
//   Ban,
// } from "lucide-react";

// const sortGroup = new Set(["asc", "desc", "unsort"]);
// const pinGroup = new Set(["pinleft", "pinright", "unpin"]);

// const baseColumnConfig: ColConfigType[] = [
//   {
//     id: "sort_asc",
//     label: "Sort By ASC",
//     icon: ArrowUp,
//     value: "asc",
//     group: "sort",
//   },
//   {
//     id: "sort_desc",
//     label: "Sort By DESC",
//     icon: ArrowDown,
//     value: "desc",
//     separator: true,
//     group: "sort",
//   },
//   {
//     id: "unsort",
//     label: "Unsort",
//     icon: Ban,
//     value: "unsort",
//     separator: true,
//     group: "sort",
//   },

//   {
//     id: "pin_left",
//     label: "Pin to Left",
//     icon: PanelLeftClose,
//     value: "pinleft",
//     group: "pin",
//   },
//   {
//     id: "pin_right",
//     label: "Pin to Right",
//     icon: PanelRightClose,
//     value: "pinright",
//     separator: true,
//     group: "pin",
//   },
//   {
//     id: "unpin",
//     label: "Unpin",
//     icon: Ban,
//     value: "unpin",
//     separator: true,
//     group: "pin",
//   },

//   {
//     id: "filter",
//     label: "Filter",
//     icon: Filter,
//     value: "filter",
//     separator: true,
//   },
//   { id: "hide", label: "Hide column", value: "hidecol", icon: EyeOff },
//   { id: "manage", label: "Manage columns", value: "managecol", icon: Settings },
// ];

// const filterOperators: FilterOperator[] = [
//   { value: "contains", label: "Contains" },
//   { value: "equals", label: "Equals" },
//   { value: "startsWith", label: "Starts with" },
//   { value: "endsWith", label: "Ends with" },
//   { value: "isEmpty", label: "Is empty" },
//   { value: "isNotEmpty", label: "Is not empty" },
// ];
