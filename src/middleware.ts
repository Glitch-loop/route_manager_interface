import { NextRequest, NextResponse } from "next/server";

import { AUTH_COOKIE_NAME } from "@/shared/constants/auth";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/login" || pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (!request.cookies.get(AUTH_COOKIE_NAME)?.value) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico).*)"],
};
