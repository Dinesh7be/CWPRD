import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { sendOtpEmail } from "@/lib/email";

const schema = z.object({
    email: z.string().email(),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsed = schema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid email" }, { status: 400 });
        }

        const { email } = parsed.data;

        // Find user by email
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            // Return success even if user not found to prevent email enumeration
            return NextResponse.json({ success: true, message: "If an account exists, an email was sent." }, { status: 200 });
        }

        // Generate OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        // Save OTP to user
        await prisma.user.update({
            where: { email },
            data: { otpCode, otpExpiresAt },
        });

        // Send Email
        await sendOtpEmail(email, otpCode);

        return NextResponse.json({ success: true, message: "OTP sent" }, { status: 200 });
    } catch (error) {
        console.error("Forgot Password Error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
