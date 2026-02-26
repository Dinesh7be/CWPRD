"use client";
// app/login/page.tsx
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError("");

        const res = await signIn("credentials", { email, password, redirect: false });

        setLoading(false);
        if (res?.error) {
            setError("Invalid email or password.");
        } else {
            router.push("/dashboard");
        }
    }

    async function handleGoogle() {
        await signIn("google", { callbackUrl: "/dashboard" });
    }

    return (
        <div style={{
            minHeight: "100vh", display: "flex", alignItems: "center",
            justifyContent: "center", background: "var(--brand-gray-50)", padding: "24px",
        }}>
            <div style={{ width: "100%", maxWidth: "420px" }}>
                {/* Logo */}
                <div style={{ textAlign: "center", marginBottom: "36px" }}>
                    <h1 style={{ fontSize: "26px", fontWeight: 800 }}>
                        Specify<span style={{ color: "var(--brand-pink)" }}>.ai</span>
                    </h1>
                    <div style={{ fontSize: "12px", color: "var(--brand-gray-500)", marginTop: "2px", fontWeight: 500 }}>
                        by ColorWhistle
                    </div>
                    <p style={{ color: "var(--brand-gray-600)", marginTop: "6px", fontSize: "14px" }}>
                        Sign in to your account
                    </p>
                </div>

                <div style={{
                    background: "white", borderRadius: "var(--radius)",
                    border: "1px solid var(--brand-gray-200)",
                    boxShadow: "var(--shadow)", padding: "36px",
                }}>
                    {/* Google SSO */}
                    <button onClick={handleGoogle} className="btn-ghost"
                        style={{ width: "100%", justifyContent: "center", marginBottom: "24px", padding: "13px" }}>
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
                                Email
                            </label>
                            <input type="email" className="input-field" value={email}
                                onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" required />
                        </div>

                        <div style={{ marginBottom: "24px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--brand-gray-800)" }}>
                                    Password
                                </label>
                                <Link href="/forgot-password" style={{ fontSize: "12px", fontWeight: 600, color: "var(--brand-pink)", textDecoration: "none" }}>
                                    Forgot password?
                                </Link>
                            </div>
                            <input type="password" className="input-field" value={password}
                                onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                        </div>

                        {error && (
                            <div style={{
                                background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "var(--radius-sm)",
                                padding: "10px 14px", marginBottom: "16px", color: "#dc2626", fontSize: "13px",
                            }}>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="btn-primary"
                            style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
                            {loading ? "Signing in…" : "Sign In"}
                        </button>
                    </form>

                    <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--brand-gray-600)" }}>
                        Don&apos;t have an account?{" "}
                        <Link href="/signup" style={{ color: "var(--brand-pink)", fontWeight: 600, textDecoration: "none" }}>
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
