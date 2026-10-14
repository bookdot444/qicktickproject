import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/adminSession";

// Pages only the main admin may open (hidden from subadmins in the sidebar too).
const ADMIN_ONLY_PATHS = ["/admin/plans", "/admin/customers", "/admin/subadmins"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifyAdminSession(req.cookies.get(ADMIN_SESSION_COOKIE)?.value);

  // Already logged in: skip the login screen.
  if (pathname === "/adminlogin") {
    return session
      ? NextResponse.redirect(new URL("/admin/dashboard", req.url))
      : NextResponse.next();
  }

  if (!session) {
    const res = NextResponse.redirect(new URL("/adminlogin", req.url));
    res.cookies.delete(ADMIN_SESSION_COOKIE);
    return res;
  }

  const adminOnly = ADMIN_ONLY_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (adminOnly && session.role !== "admin") {
    return NextResponse.redirect(new URL("/admin/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/adminlogin"],
};
