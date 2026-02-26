import nodemailer from 'nodemailer';

export async function sendOtpEmail(toEmail: string, otpCode: string) {
    // If SMTP credentials aren't provided, just log it for dev purposes
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || "587");
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || '"Specify.ai" <noreply@specify.ai>';

    if (!host || !user || !pass) {
        console.warn("\n=== OTP EMAIL LOG (Missing SMTP Credentials) ===");
        console.warn(`To: ${toEmail}`);
        console.warn(`OTP Code: ${otpCode}`);
        console.warn("================================================\n");
        return;
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for other ports
        auth: { user, pass },
    });

    const mailOptions = {
        from,
        to: toEmail,
        subject: "Verify your email address - ColorWhistle PRD",
        html: `
            <div style="font-family: 'Inter', Arial, sans-serif; max-width: 500px; margin: 0 auto; background: white; border: 1px solid #eaeaea; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
                <div style="background: #111; padding: 24px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">colorwhistle<span style="color: #E57E7F;">PRD</span></h1>
                </div>
                <div style="padding: 32px 24px;">
                    <h2 style="color: #111; font-size: 18px; margin-top: 0; margin-bottom: 12px;">Authentication Code</h2>
                    <p style="color: #555; font-size: 15px; line-height: 1.6; margin: 0 0 24px 0;">
                        Please use the 6-digit verification code below to securely authenticate your account. This code will expire in exactly 10 minutes.
                    </p>
                    <div style="background: #fafaf9; border: 1px solid #eee; padding: 20px; text-align: center; border-radius: 8px;">
                        <strong style="font-size: 36px; letter-spacing: 12px; color: #111; font-weight: 800;">${otpCode}</strong>
                    </div>
                </div>
                <div style="background: #fafaf9; padding: 20px 24px; text-align: center; border-top: 1px solid #eaeaea;">
                    <p style="color: #888; font-size: 13px; margin: 0;">
                        If you did not request this code, please safely ignore this email or contact support.
                    </p>
                </div>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`[Email] OTP sent to ${toEmail}`);
    } catch (error) {
        console.error(`[Email] Failed to send OTP to ${toEmail}:`, error);
        throw new Error("Failed to send verification email.");
    }
}
