"use client";
// app/signup/page.tsx

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [step, setStep] = useState<"details" | "otp">("details");
    const [otpCode, setOtpCode] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || "Registration failed. Please try again.");
                setLoading(false);
                return;
            }

            // Move to OTP step on successful registration
            setStep("otp");
        } catch (err) {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    async function handleVerifyOtp(e: React.FormEvent) {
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

            // Auto sign in after successful verification
            await signIn("credentials", { email, password, callbackUrl: "/dashboard" });
        } catch (err) {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    async function handleGoogle() {
        await signIn("google", { callbackUrl: "/dashboard" });
    }

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--brand-gray-50)",
            padding: "24px",
        }}>
            <div style={{ width: "100%", maxWidth: "420px" }}>
                <div style={{ textAlign: "center", marginBottom: "36px" }}>
                    <h1 style={{ fontSize: "26px", fontWeight: 800 }}>
                        Specify<span style={{ color: "var(--brand-pink)" }}>.ai</span>
                    </h1>
                    <div style={{ fontSize: "12px", color: "var(--brand-gray-500)", marginTop: "2px", fontWeight: 500 }}>
                        by ColorWhistle
                    </div>
                    <p style={{ color: "var(--brand-gray-600)", marginTop: "6px", fontSize: "14px" }}>
                        {step === "details" ? "Create your account" : "Verify your email"}
                    </p>
                </div>

                <div style={{
                    background: "white",
                    borderRadius: "var(--radius)",
                    border: "1px solid var(--brand-gray-200)",
                    boxShadow: "var(--shadow)",
                    padding: "36px",
                }}>
                    {step === "details" ? (
                        <>
                            <button
                                onClick={handleGoogle}
                                className="btn-ghost"
                                style={{ width: "100%", justifyContent: "center", marginBottom: "24px", padding: "13px" }}
                            >
                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                    <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
                                    <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
                                    <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
                                    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
                                </svg>
                                Continue with Google
                            </button>

                            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
                                <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--brand-gray-200)" }} />
                                <span style={{ color: "var(--brand-gray-400)", fontSize: "12px" }}>or</span>
                                <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--brand-gray-200)" }} />
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: "16px" }}>
                                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)" }}>
                                        Full Name
                                    </label>
                                    <input type="text" className="input-field" value={name}
                                        onChange={(e) => setName(e.target.value)} placeholder="John Smith" required />
                                </div>

                                <div style={{ marginBottom: "16px" }}>
                                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)" }}>
                                        Email
                                    </label>
                                    <input type="email" className="input-field" value={email}
                                        onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" required />
                                </div>

                                <div style={{ marginBottom: "24px" }}>
                                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)" }}>
                                        Password
                                    </label>
                                    <input type="password" className="input-field" value={password}
                                        onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" minLength={8} required />
                                    <p style={{ fontSize: "12px", color: "var(--brand-gray-400)", marginTop: "4px" }}>
                                        Minimum 8 characters
                                    </p>
                                </div>

                                {error && (
                                    <div style={{
                                        background: "#fef2f2", border: "1px solid #fecaca",
                                        borderRadius: "var(--radius-sm)", padding: "10px 14px",
                                        marginBottom: "16px", color: "#dc2626", fontSize: "13px",
                                    }}>
                                        {error}
                                    </div>
                                )}

                                <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
                                    {loading ? "Creating account…" : "Create Account"}
                                </button>
                            </form>

                            <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--brand-gray-600)" }}>
                                Already have an account?{" "}
                                <Link href="/login" style={{ color: "var(--brand-pink)", fontWeight: 600, textDecoration: "none" }}>
                                    Sign in
                                </Link>
                            </p>
                        </>
                    ) : (
                        <form onSubmit={handleVerifyOtp}>
                            <p style={{ textAlign: "center", marginBottom: "24px", color: "var(--brand-gray-600)", fontSize: "14px", lineHeight: "1.5" }}>
                                We've sent a 6-digit verification code to <br />
                                <strong>{email}</strong>
                            </p>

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
                                    marginBottom: "16px", color: "#dc2626", fontSize: "13px",
                                }}>
                                    {error}
                                </div>
                            )}

                            <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
                                {loading ? "Verifying..." : "Verify & Continue"}
                            </button>

                            <p style={{ textAlign: "center", marginTop: "24px", fontSize: "13px", color: "var(--brand-gray-600)" }}>
                                Didn't receive the code?{" "}
                                <button type="button" onClick={handleSubmit} style={{ background: "none", border: "none", padding: 0, color: "var(--brand-pink)", fontWeight: 600, cursor: "pointer" }} disabled={loading}>
                                    Resend
                                </button>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
