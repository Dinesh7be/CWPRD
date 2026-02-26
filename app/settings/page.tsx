"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";

export default function SettingsPage() {
    const [apiKey, setApiKey] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: "", type: "" });

    useEffect(() => {
        // Fetch existing key on mount
        async function fetchSettings() {
            try {
                const res = await fetch("/api/settings");
                if (res.ok) {
                    const data = await res.json();
                    if (data.openaiKey) {
                        setApiKey(data.openaiKey);
                    }
                }
            } catch (error) {
                console.error("Failed to load settings:", error);
            }
        }
        fetchSettings();
    }, []);

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: "", type: "" });

        try {
            const res = await fetch("/api/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ openaiKey: apiKey.trim() }),
            });

            if (res.ok) {
                setMessage({ text: "Settings saved successfully.", type: "success" });
            } else {
                setMessage({ text: "Failed to save settings.", type: "error" });
            }
        } catch (error) {
            console.error("Save error:", error);
            setMessage({ text: "An unexpected error occurred.", type: "error" });
        } finally {
            setSaving(false);
        }
    }

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "var(--brand-gray-50)" }}>
            <Sidebar />

            <div style={{ flex: 1, padding: "48px", maxWidth: "1200px", margin: "0 auto" }}>
                <header style={{ marginBottom: "40px" }}>
                    <h1 style={{ fontSize: "28px", fontWeight: 800, color: "var(--brand-gray-900)" }}>Settings</h1>
                    <p style={{ color: "var(--brand-gray-600)", marginTop: "8px", fontSize: "15px" }}>
                        Manage your application preferences and API integrations.
                    </p>
                </header>

                <div style={{
                    background: "white",
                    borderRadius: "16px",
                    border: "1px solid var(--brand-gray-200)",
                    boxShadow: "var(--shadow-sm)",
                    padding: "32px",
                    maxWidth: "600px"
                }}>
                    <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "24px" }}>OpenAI Integration</h2>

                    <form onSubmit={handleSave}>
                        <div style={{ marginBottom: "20px" }}>
                            <label style={{ display: "block", fontSize: "14px", fontWeight: 600, marginBottom: "8px", color: "var(--brand-gray-800)" }}>
                                OpenAI API Key
                            </label>
                            <input
                                type="password"
                                className="input-field"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="sk-..."
                                style={{ width: "100%" }}
                            />
                            <p style={{ fontSize: "13px", color: "var(--brand-gray-500)", marginTop: "8px", lineHeight: 1.5 }}>
                                Enter your personal OpenAI API key. This key will be used for all AI interactions within your projects. Your key is securely stored in your account.
                            </p>
                        </div>

                        {message.text && (
                            <div style={{
                                padding: "12px",
                                borderRadius: "8px",
                                marginBottom: "20px",
                                fontSize: "14px",
                                background: message.type === "success" ? "#ecfdf5" : "#fef2f2",
                                color: message.type === "success" ? "#059669" : "#dc2626",
                                border: `1px solid ${message.type === "success" ? "#a7f3d0" : "#fecaca"}`
                            }}>
                                {message.text}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={saving}
                            style={{ opacity: saving ? 0.7 : 1 }}
                        >
                            {saving ? "Saving..." : "Save Settings"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
