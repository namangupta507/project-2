import { NextResponse } from "next/server";

export async function POST() {
    const response = NextResponse.json({ success: true });

    response.cookies.set({
        name: "authToken",
        value: "",
        path: "/",
        maxAge: 0,
        httpOnly: true,   // ✅ match original
        secure: true,     // ✅ match original (only if using https)
        sameSite: "lax",  // ✅ match original
    });

    return response;
}