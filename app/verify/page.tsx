"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email");
    const provider = searchParams.get("provider");

    const [otpCode, setOtpCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (!email) {
        return (
            <div style={{ textAlign: "center", padding: "40px", width: "100%", maxWidth: "420px", margin: "0 auto" }}>
                <p>Invalid request. Missing email.</p>
                <Link href="/login" style={{ color: "var(--brand-pink)", fontWeight: 600 }}>Go back to login</Link>
            </div>
        );
    }

    async function handleVerify(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otpCode }),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || "Invalid or expired OTP.");
                setLoading(false);
                return;
            }

            if (provider === "google") {
                // Instantly re-trigger Google Auth callback, which will now succeed
                await signIn("google", { callbackUrl: "/dashboard" });
            } else {
                router.push("/login?verified=true");
            }
        } catch (err) {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div style={{ width: "100%", maxWidth: "420px", margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "36px" }}>
                <h1 style={{ fontSize: "26px", fontWeight: 800 }}>
                    Specify<span style={{ color: "var(--brand-pink)" }}>.ai</span>
                </h1>
                <div style={{ fontSize: "12px", color: "var(--brand-gray-500)", marginTop: "2px", fontWeight: 500 }}>
                    by ColorWhistle
                </div>
                <p style={{ color: "var(--brand-gray-600)", marginTop: "6px", fontSize: "14px", lineHeight: 1.5 }}>
                    We've sent a 6-digit verification code to <br />
                    <strong>{email}</strong>
                </p>
            </div>

            <div style={{
                background: "white",
                borderRadius: "var(--radius)",
                border: "1px solid var(--brand-gray-200)",
                boxShadow: "var(--shadow)",
                padding: "36px",
            }}>
                <form onSubmit={handleVerify}>
                    <div style={{ marginBottom: "24px" }}>
                        <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)", textAlign: "center" }}>
                            Verification Code
                        </label>
                        <input
                            type="text"
                            className="input-field"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="000000"
                            maxLength={6}
                            required
                            style={{ textAlign: "center", fontSize: "24px", letterSpacing: "8px", fontWeight: 700, padding: "16px" }}
                        />
                    </div>

                    {error && (
                        <div style={{
                            background: "#fef2f2", border: "1px solid #fecaca",
                            borderRadius: "var(--radius-sm)", padding: "10px 14px",
                            marginBottom: "16px", color: "#dc2626", fontSize: "13px", textAlign: "center"
                        }}>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
                        {loading ? "Verifying…" : "Verify Email"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--brand-gray-600)" }}>
                    <Link href="/login" style={{ color: "var(--brand-gray-500)", fontWeight: 600, textDecoration: "none" }}>
                        Back to Login
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default function VerifyPage() {
    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--brand-gray-50)",
            padding: "24px",
        }}>
            <Suspense fallback={<div style={{ textAlign: "center", width: "100%", maxWidth: "420px" }}>Loading...</div>}>
                <VerifyContent />
            </Suspense>
        </div>
    );
}
