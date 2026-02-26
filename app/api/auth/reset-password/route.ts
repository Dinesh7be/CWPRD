import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const schema = z.object({
    email: z.string().email(),
    otpCode: z.string().length(6),
    password: z.string().min(8),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsed = schema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid input data" }, { status: 400 });
        }

        const { email, otpCode, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            return NextResponse.json({ error: "Invalid request" }, { status: 404 });
        }

        if (user.otpCode !== otpCode) {
            return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
        }

        if (!user.otpExpiresAt || new Date() > user.otpExpiresAt) {
            return NextResponse.json({ error: "Verification code has expired" }, { status: 400 });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Update user: Change password, verify email (just in case), clear OTP
        await prisma.user.update({
            where: { email },
            data: {
                password: hashedPassword,
                emailVerified: user.emailVerified ? user.emailVerified : new Date(),
                otpCode: null,
                otpExpiresAt: null,
            }
        });

        return NextResponse.json({ success: true, message: "Password reset successfully" }, { status: 200 });
    } catch (error) {
        console.error("Reset Password Error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
