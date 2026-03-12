import { NextRequest, NextResponse } from "next/server";

import { mockUsers, User } from "./mock/user";
import { findMany } from "./lib/db/mockRepo";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    // 1. Extract and Validate Params
    const sortBy = (searchParams.get("sortBy") ?? "name") as keyof User;
    const order = (searchParams.get("order") ?? "asc") as "asc" | "desc";
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const pageSize = Math.max(1, Number(searchParams.get("pageSize") ?? 10));

    const SORTABLE_COLUMNS: (keyof User)[] = [
      "name",
      "email",
      "age",
      "createdAt",
    ];

    if (!SORTABLE_COLUMNS.includes(sortBy)) {
      return NextResponse.json(
        { success: false, error: `Invalid sort column: ${sortBy}` },
        { status: 400 },
      );
    }

    // 2. Fetch Data using your repo helper
    const users = findMany(mockUsers, {
      orderBy: { [sortBy]: order },
      take: pageSize,
      skip: (page - 1) * pageSize,
    });

    // 3. Calculate Metadata
    const totalCount = mockUsers.length;
    const totalPages = Math.ceil(totalCount / pageSize);

    // 4. Return standardized response for fetchWithTiming
    return NextResponse.json({
      success: true,
      data: users,
      total: totalCount,
      totalPages: totalPages,
      pageIndex: page,
      pageSize: pageSize,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Internal Server Error", error: err },
      { status: 500 },
    );
  }
}
