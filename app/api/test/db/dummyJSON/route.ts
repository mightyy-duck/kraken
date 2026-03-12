import { NextResponse, NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { keyword = "", field = [], page = 1, limit = 10 } = await req.json();

    const skip = (page - 1) * limit;

    const res = await fetch(
      `https://dummyjson.com/users?limit=30`, //
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Failed" }, { status: 500 });
    }

    const data = await res.json();

    const filtered = data.users
      .map((u: any) => ({ ...u, name: `${u.givenName} ${u.lastName}` }))
      .filter((u: any) =>
        field.some((key: string) =>
          String(u[key] ?? "")
            .toLowerCase()
            .includes(keyword.toLowerCase()),
        ),
      );

    const paginated = filtered.slice(skip, skip + limit);

    return NextResponse.json({
      PersonalData: paginated,
      total: filtered.length,
      limit,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Server error", detail: error },
      { status: 500 },
    );
  }
}
