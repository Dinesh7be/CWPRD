"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus("loading");
        setErrorMessage("");

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (!res.ok) {
                const data = await res.json();
                setErrorMessage(data.error || "Failed to send reset code.");
                setStatus("error");
                return;
            }

            setStatus("success");
            // Give them a moment to read the success message, then redirect to reset-password
            setTimeout(() => {
                router.push(`/reset-password?email=${encodeURIComponent(email)}`);
            }, 2000);

        } catch (err) {
            setErrorMessage("Network error. Please try again.");
            setStatus("error");
        }
    }

    return (
        <div style={{
            minHeight: "100vh", display: "flex", alignItems: "center",
            justifyContent: "center", background: "var(--brand-gray-50)", padding: "24px",
        }}>
            <div style={{ width: "100%", maxWidth: "420px", margin: "0 auto" }}>
                <div style={{ textAlign: "center", marginBottom: "36px" }}>
                    <h1 style={{ fontSize: "26px", fontWeight: 800 }}>
                        Specify<span style={{ color: "var(--brand-pink)" }}>.ai</span>
                    </h1>
                    <div style={{ fontSize: "12px", color: "var(--brand-gray-500)", marginTop: "2px", fontWeight: 500 }}>
                        by ColorWhistle
                    </div>
                    <p style={{ color: "var(--brand-gray-600)", marginTop: "6px", fontSize: "14px", lineHeight: 1.5 }}>
                        Enter your account email.<br />We'll send you a 6-digit code to reset your password.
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
                            <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>Check your inbox</h3>
                            <p style={{ color: "var(--brand-gray-600)", fontSize: "14px", margin: "0 0 24px 0" }}>
                                We sent a recovery code to <strong>{email}</strong>
                            </p>
                            <p style={{ color: "var(--brand-gray-400)", fontSize: "12px", margin: 0 }}>
                                Redirecting you to the reset page...
                            </p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: "24px" }}>
                                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px", color: "var(--brand-gray-800)" }}>
                                    Email Address
                                </label>
                                <input
                                    type="email" className="input-field" value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@company.com" required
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
                                {status === "loading" ? "Sending Code…" : "Send Reset Code"}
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
        </div>
    );
}
