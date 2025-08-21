import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const role = req.cookies.get("role")?.value;
  const { pathname } = req.nextUrl;

  // Boleh masuk ke login/register tanpa token
  if (!token && !pathname.startsWith("/auth/login") && !pathname.startsWith("/auth/register")) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  // Proteksi halaman admin → cuma Admin
  if (pathname.startsWith("/admin") && role !== "Admin") {
    return NextResponse.redirect(new URL("/user/articles", req.url));
  }

  // Proteksi halaman user → cuma User
  if (pathname.startsWith("/user") && role !== "User") {
    return NextResponse.redirect(new URL("/admin/articles", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/user/:path*",
    "/admin/:path*",
    "/auth/:path*",
    "/categories/:path*",
  ],
};
