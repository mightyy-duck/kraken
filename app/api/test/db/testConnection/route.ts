import { NextResponse } from "next/server";

import { getSqlPool } from "@/utils/azure-sql";

export async function GET(request: Request) {
  try {
    // ✅ read query params (GET not use request.json)
    const { searchParams } = new URL(request.url);

    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);

    const baseQuery = process.env.BASE_QUERY_STATEMENT?.trim();

    if (!baseQuery) {
      return NextResponse.json(
        { error: "Missing BASE_QUERY_STATEMENT" },
        { status: 400 },
      );
    }

    const pool = await getSqlPool();
    const sqlRequest = pool.request();

    // console.log({pool, sqlRequest});

    const result = await sqlRequest.query(baseQuery);

    const total = result.recordset[0]?.total ?? 0;

    return NextResponse.json({
      PersonalData: result.recordset,
      total,
      page,
      limit,
    });
  } catch (err) {
    console.error("SQL error:", err);

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
