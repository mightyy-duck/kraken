// app/api/search/route.ts
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase() || "";

  // Simulate a huge dataset
  const mockData = Array.from({ length: 10000 }).map((_, i) => ({
    id: i,
    title: `Enterprise Component ${i}`,
    category: i % 3 === 0 ? "UI Library" : "Backend Logic",
  }));

  // Simulate network & DB latency
  await new Promise((resolve) => setTimeout(resolve, 500));

  const filtered = mockData
    .filter((item) => item.title.toLowerCase().includes(q))
    .slice(0, 10); // Return only top 10 for performance

  return NextResponse.json(filtered);
}
