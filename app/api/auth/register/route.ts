// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { sendOtpEmail } from "@/lib/email";

const schema = z.object({
    name: z.string().min(1).max(100),
    email: z.string().email(),
    password: z.string().min(8).max(100),
});

export async function POST(req: NextRequest) {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        if (!existing.emailVerified) {
            // Re-send OTP if they exist but aren't verified yet
            const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
            const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

            await prisma.user.update({
                where: { email },
                data: { otpCode, otpExpiresAt },
            });
            await sendOtpEmail(email, otpCode);
            return NextResponse.json({ success: true, message: "OTP resent" }, { status: 200 });
        }

        return NextResponse.json(
            { error: "An account with this email already exists." },
            { status: 409 }
        );
    }

    const hashed = await bcrypt.hash(password, 12);
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await prisma.user.create({
        data: {
            name,
            email,
            password: hashed,
            otpCode,
            otpExpiresAt,
            // emailVerified is null by default
        },
    });

    await sendOtpEmail(email, otpCode);

    return NextResponse.json({ success: true, message: "OTP sent" }, { status: 201 });
}
