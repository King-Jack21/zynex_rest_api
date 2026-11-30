import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * Proteksi route berbasis sesi.
 * - /dashboard/*          -> redirect ke landing bila belum login.
 * - /api/payment/*        -> 401 JSON bila belum login.
 *
 * Catatan: /api/v1/* TIDAK dilindungi di middleware karena gateway publik
 * untuk bot memakai header x-api-key, bukan sesi browser. Validasi key
 * dilakukan di route handler (app/api/v1/[...path]/route.ts).
 */
export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard")) {
    if (!token) {
      const loginUrl = new URL("/", request.url);
      loginUrl.searchParams.set("signin", "1");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/payment")) {
    if (!token) {
      return NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Sesi tidak ditemukan. Silakan masuk terlebih dahulu." } },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/payment/:path*"],
};
