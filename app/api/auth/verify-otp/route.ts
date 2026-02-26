import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
    email: z.string().email(),
    otpCode: z.string().length(6),
});

export async function POST(req: NextRequest) {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { email, otpCode } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.emailVerified) {
        return NextResponse.json({ error: "Email already verified" }, { status: 400 });
    }

    if (user.otpCode !== otpCode) {
        return NextResponse.json({ error: "Invalid OTP code" }, { status: 400 });
    }

    if (!user.otpExpiresAt || new Date() > user.otpExpiresAt) {
        return NextResponse.json({ error: "OTP code has expired" }, { status: 400 });
    }

    // Verify user and clear OTP fields
    await prisma.user.update({
        where: { email },
        data: {
            emailVerified: new Date(),
            otpCode: null,
            otpExpiresAt: null,
        }
    });

    return NextResponse.json({ success: true }, { status: 200 });
}
