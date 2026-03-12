import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Only target your report routes
  if (pathname.startsWith("/development/report")) {
    // Check if essential params are missing
    if (!searchParams.has("page") || !searchParams.has("pageSize")) {
      const url = request.nextUrl.clone();

      // Set Defaults
      url.searchParams.set("query", "");
      url.searchParams.set("page", "1");
      url.searchParams.set("pageSize", "10");
      url.searchParams.set("sort", "asc");
      url.searchParams.set("sortBy", "");

      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

// Ensure middleware only runs on specific paths for performance
export const config = {
  matcher: ["/development/report/:path*"],
};
