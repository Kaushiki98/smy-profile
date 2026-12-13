import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

const staff = new Set(["SUPER_ADMIN", "ADMIN", "SALES", "PROCUREMENT", "FINANCE"]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const protectedPath =
    pathname.startsWith("/admin") || pathname.startsWith("/buyer") || pathname.startsWith("/supplier");
  if (!protectedPath) return NextResponse.next();
  const access = request.cookies.get("le_access")?.value;
  const refresh = request.cookies.get("le_refresh")?.value;
  if (!access && !refresh) return redirect(request);
  if (!access) return NextResponse.next();
  try {
    const configured = process.env.JWT_ACCESS_SECRET;
    // Never fall back to a known secret in production.
    if (!configured && process.env.NODE_ENV === "production") return redirect(request);
    const secret = new TextEncoder().encode(configured || "development-only-access-secret");
    const { payload } = await jwtVerify(access, secret);
    const roles = Array.isArray(payload.roles) ? payload.roles.map(String) : [];
    if (pathname.startsWith("/admin") && !roles.some((role) => staff.has(role)))
      return redirect(request, homeFor(roles));
    if (pathname.startsWith("/buyer") && !roles.includes("BUYER") && !roles.some((role) => staff.has(role)))
      return redirect(request, homeFor(roles));
    if (pathname.startsWith("/supplier") && !roles.includes("SUPPLIER") && !roles.some((role) => staff.has(role)))
      return redirect(request, homeFor(roles));
    return NextResponse.next();
  } catch {
    return refresh ? NextResponse.next() : redirect(request);
  }
}

function homeFor(roles: string[]) {
  if (roles.some((role) => staff.has(role))) return "/admin";
  if (roles.includes("SUPPLIER")) return "/supplier";
  if (roles.includes("BUYER")) return "/buyer";
  return "/login";
}

function redirect(request: NextRequest, path = "/login") {
  const url = request.nextUrl.clone();
  url.pathname = path;
  if (path === "/login") url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/buyer", "/buyer/:path*", "/supplier", "/supplier/:path*"],
};
