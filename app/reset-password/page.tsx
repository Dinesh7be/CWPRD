"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const initialEmail = searchParams.get("email") || "";

    const [email, setEmail] = useState(initialEmail);
    const [otpCode, setOtpCode] = useState("");
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus("loading");
        setErrorMessage("");

        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otpCode, password }),
            });

            if (!res.ok) {
                const data = await res.json();
                setErrorMessage(data.error || "Failed to reset password.");
                setStatus("error");
                return;
            }

            setStatus("success");
            // Redirect to login after a brief pause
            setTimeout(() => {
                router.push("/login?reset=success");
            }, 2000);

        } catch (err) {
            setErrorMessage("Network error. Please try again.");
            setStatus("error");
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
                    Enter the verification code sent to your email<br />and choose a new password.
                </p>
            </div>

            <div style={{
                background: "white", borderRadius: "var(--radius)",
                border: "1px solid var(--brand-gray-200)",
                boxShadow: "var(--shadow)", padding: "36px",
            }}>
                {status === "success" ? (
                    <div style={{ textAlign: "center" }}>
                        <div style={{
                            width: "48px", height: "48px", borderRadius: "50%", background: "#ecfdf5",
                            color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 16px", fontSize: "24px"
                        }}>✓</div>
                        <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>Password Reset Complete</h3>
                        <p style={{ color: "var(--brand-gray-600)", fontSize: "14px", margin: "0 0 24px 0" }}>
                            Your password has been successfully updated.
                        </p>
                        <p style={{ color: "var(--brand-gray-400)", fontSize: "12px", margin: 0 }}>
                            Redirecting you to login...
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        {!initialEmail && (
                            <div style={{ marginBottom: "16px" }}>
                                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)" }}>
                                    Email Address
                                </label>
                                <input
                                    type="email" className="input-field" value={email}
                                    onChange={(e) => setEmail(e.target.value)} required
                                />
                            </div>
                        )}

                        <div style={{ marginBottom: "16px" }}>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)" }}>
                                6-Digit Code
                            </label>
                            <input
                                type="text" className="input-field" value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                placeholder="000000" maxLength={6} required
                                style={{ textAlign: "center", fontSize: "20px", letterSpacing: "4px", fontWeight: 700 }}
                            />
                        </div>

                        <div style={{ marginBottom: "24px" }}>
                            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)" }}>
                                New Password
                            </label>
                            <input
                                type="password" className="input-field" value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••" minLength={8} required
                            />
                        </div>

                        {status === "error" && (
                            <div style={{
                                background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "var(--radius-sm)",
                                padding: "10px 14px", marginBottom: "16px", color: "#dc2626", fontSize: "13px",
                            }}>
                                {errorMessage}
                            </div>
                        )}

                        <button type="submit" className="btn-primary"
                            style={{ width: "100%", justifyContent: "center" }} disabled={status === "loading"}>
                            {status === "loading" ? "Resetting…" : "Reset Password"}
                        </button>
                    </form>
                )}

                <div style={{ textAlign: "center", marginTop: "24px" }}>
                    <Link href="/login" style={{ color: "var(--brand-gray-500)", fontSize: "13px", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                        Back to log in
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <div style={{
            minHeight: "100vh", display: "flex", alignItems: "center",
            justifyContent: "center", background: "var(--brand-gray-50)", padding: "24px",
        }}>
            <Suspense fallback={<div>Loading...</div>}>
                <ResetPasswordContent />
            </Suspense>
        </div>
    );
}
