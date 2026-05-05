// /api/auth/set-cookie
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const { token } = await req.json();

    const response = NextResponse.json({ success: true });

    response.cookies.set({
        name: "authToken",
        value: token,
        httpOnly: true, // 🔥 important
        path: "/",
        sameSite: "lax",
        secure: true, // true in production (https)
    });

    return response;
}