import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl

    // Protect /admin routes — only admins
    if (pathname.startsWith("/admin")) {
        // Over HTTPS, Auth.js names the session cookie with the __Secure- prefix
        const secureCookie = req.nextUrl.protocol === "https:"
        const token = await getToken({ req, secret: process.env.AUTH_SECRET, secureCookie })

        if (!token) {
            return NextResponse.redirect(new URL("/login", req.url))
        }

        if (token.role !== "ADMIN") {
            return NextResponse.redirect(new URL("/", req.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/admin/:path*"],
}
