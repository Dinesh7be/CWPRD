// proxy.ts — Next.js 16 route protection
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export default async function proxy(req: NextRequest) {
    const token = await getToken({
        req,
        secret: process.env.AUTH_SECRET,
    });

    if (!token) {
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/session/:path*",
        "/document/:path*",
        "/api/sessions/:path*",
        "/api/chat/:path*",
        "/api/compile/:path*",
        "/api/export/:path*",
    ],
};
