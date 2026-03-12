// app/api/location/route.ts
import type { TableMeta } from "@/@types/tables.types";

import { NextRequest, NextResponse } from "next/server";

import { mockReports } from "./mock/report";

import { findMany } from "@/utils/table"; // Assuming this handles sorting/paging

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  try {
    // 1. Extract Params
    const limit = Number(searchParams.get("limit")); // Total mock "DB" size
    const searchTerm = searchParams.get("query")?.toLowerCase() ?? ""; // For searching
    const sortBy = searchParams.get("sortBy");
    const order = (searchParams.get("order") ?? "asc") as "asc" | "desc";
    const pageIndex = Math.max(1, Number(searchParams.get("page") ?? 1));
    const pageSize = Math.max(1, Number(searchParams.get("pageSize") ?? 10));
    // 2. APPLY SORTING & PAGINATION
    // We pass the ALREADY FILTERED data to findMany

    const filteredReportData = mockReports.filter((row) => {
      if (!searchTerm || searchTerm === "") return true;

      // Search across specific fields (e.g., id, status, or joined name)
      return JSON.stringify(row)
        .toLowerCase()
        .includes(searchTerm?.toLowerCase());
    });
    const skip = (pageIndex - 1) * pageSize;
    const limitedReportData = findMany(filteredReportData, {
      orderBy: sortBy ? { [sortBy]: order } : undefined,
      take: pageSize,
      skip,
    });

    console.log({
      mockReports: mockReports.length,
      filteredReportData: filteredReportData.length,
      limitedReportData: limitedReportData.length,
      limit: limit ?? filteredReportData.length,
      sortBy,
      order,
      pageSize,
      pageIndex,
      skip,
      sliceFrom: skip,
      sliceTo: limit || filteredReportData.length,
    });
    // 3. Metadata based on FILTERED data
    const totalCount = mockReports.length; // Count after filtering
    const pageCount = Math.ceil(totalCount / pageSize);

    const config: TableMeta = {
      pagination: true,
      sortable: [
        {
          col: "id",
          order: "desc",
        },
      ],

      align: {
        center: ["id"],
      },
      joined: [
        {
          head: ["name"],
          sub: ["email", "normal"],
          as: "joined",
        },
      ],
      status: {
        config: {
          success: ["Success", "Online", "Filled", "Passed", "True", "Open"],
          failed: [
            "Failed",
            "Offline",
            "Danger",
            "Blocked",
            "Not Passed",
            "False",
            "Closed",
          ],
          info: ["Info", "Information"],
          warning: ["Warning", "Alert", "Partially Filled"],
          custom: [
            {
              column: ["Rejected"],
              hex: "#6d5ae3",
            },
          ],
        },
        dot: ["status_dot"],
        tag: ["status_tag"],
        chip: ["status_chip"],
      },
      link: [
        {
          column: ["Link"],
          config: {
            redirect: [
              {
                value: "e",
                style: "contain",
                match: "broad",
                redirectOption: "external",
              },
            ],
            color: [
              {
                value: "e",
                style: "contain",
                match: "broad",
                colorOption: "success",
              },
              {
                value: "r",
                colorOption: "danger",
              },
            ],
            style: "plain",
            url: "https://dummyjson.com/auth/login",
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: "emilys",
              password: "emilyspass",
              expiresInMins: 30, // optional, defaults to 60
            }),
            credentials: "include", // Include cookies (e.g., accessToken) in the request
          },
        },
      ],
      object: ["object2"],
      table: ["object_render"],
      // table2: [
      //     {
      //         layout: 'horizontal',
      //         column: []
      //     },
      //     {
      //         layout: 'vertical',
      //         column: []
      //     }
      // ],
      hidden: ["hidden", "object"], //"joined", "normal", "object", "status_tag", "status_dot", "link", "button"
    };

    const column = [
      "_uuid",
      "id",
      "hidden",
      "joined",
      "normal",
      "status_chip",
      "status_dot",
      "status_tag",
      "Link",
      "button",
      "object",
      "object2",
      "object_render",
    ];

    return NextResponse.json(
      {
        message: "succeeded",
        success: true,
        report: {
          mode: "horizontal",
          config: config,
          columns: column,
          rows: limitedReportData,
          pagination: {
            filtered: filteredReportData.length,
            totalCount, // Total results matching search
            pageCount,
            pageIndex,
            pageSize,
          },
        },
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
