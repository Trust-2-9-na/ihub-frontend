// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Define routes that require auth
const protectedRoutes: { [key: string]: string[] } = {
  "/dashboard": ["student", "mentor", "supervisor", "admin"],
  "/admin": ["admin"], 
  "/mentor-panel": ["mentor"],
  "/student-panel": ["student"],
  "/supervisor-panel": ["supervisor"],
};

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const token = req.cookies.get("token")?.value; // or check your auth cookie/JWT

  if (!token) {
    // Not logged in, redirect to login
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Decode token (optional) to get role
  let role: string | undefined;
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
    role = payload.role;
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Check route permissions
  for (const path in protectedRoutes) {
    if (req.nextUrl.pathname.startsWith(path)) {
      if (!protectedRoutes[path].includes(role!)) {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/mentor-panel/:path*", "/student-panel/:path*", "/supervisor-panel/:path*"],
};
