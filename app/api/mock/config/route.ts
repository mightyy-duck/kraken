// app/api/location/route.ts
import type { ConfigProps } from "@/configs/sidebar";

import { NextResponse } from "next/server";
export async function GET() {
  const MAINCONFIG: ConfigProps[] = [
    {
      title: "Menu1 without template",
      as: "menu",
      icon: "icon-name",
      path: "",
      description: "",
      // template: "",
      config: {},
    },
    {
      title: "Menu1 with template",
      as: "menu",
      icon: "icon-name",
      path: "",
      description: "",
      template: "",
      config: {},
    },
    {
      title: "Section 1 without template",
      as: "section",
      // icon: "icon-name",
      path: "section",
      description: "",
      template: "",
      config: {},
      item: [
        {
          title: "Menu2.1 without template",
          as: "menu",
          icon: "icon-name",
          path: "menu1",
          description: "",
          template: "",
          config: {},
        },
        {
          title: "Menu2.2 with template",
          as: "menu",
          icon: "icon-name",
          path: "menu1",
          description: "",
          template: "",
          config: {},
        },
      ],
    },
    {
      title: "Section 2 with template",
      as: "section",
      // icon: "icon-name",
      path: "section",
      description: "",
      template: "",
      config: {},
      item: [
        {
          title: "Menu3.1 without template",
          as: "menu",
          icon: "icon-name",
          path: "menu1",
          description: "",
          // template: "",
          config: {},
        },
      ],
    },
    {
      title: "Menu4 with template",
      as: "menu",
      icon: "icon-name",
      path: "menu1",
      description: "",
      template: "",
      config: {},
      item: [
        {
          title: "Menu4.1 without template",
          as: "submenu",
          icon: "icon-name",
          path: "menu1",
          description: "",
          // template: "",
          config: {},
        },
        {
          title: "Menu4.2  with template",
          as: "submenu",
          icon: "icon-name",
          path: "menu1",
          description: "",
          template: "",
          config: {},
        },
      ],
    },
  ];

  try {
    return NextResponse.json(
      {
        message: "succeeded",
        success: true,
        menu: MAINCONFIG,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API_ERROR]", error);

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
