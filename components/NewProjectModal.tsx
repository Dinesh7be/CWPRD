"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface NewProjectModalProps {
    open: boolean;
    onClose: () => void;
}

export default function NewProjectModal({ open, onClose }: NewProjectModalProps) {
    const router = useRouter();
    const [title, setTitle] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleCreate() {
        if (!title.trim()) return;
        setLoading(true);

        const res = await fetch("/api/sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: title.trim() }),
        });

        if (res.ok) {
            const data = await res.json();
            onClose();
            router.push(`/session/${data.id}`);
        } else {
            setLoading(false);
            alert("Failed to create project. Please try again.");
        }
    }

    if (!open) return null;

    return (
        <div
            style={{
                position: "fixed", inset: 0, zIndex: 10000,
                background: "rgba(0,0,0,0.5)",
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: "24px",
            }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div style={{
                background: "white", borderRadius: "16px",
                padding: "32px", width: "100%", maxWidth: "480px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
            }}>
                <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px", color: "black" }}>
                    Start New Project
                </h2>
                <p style={{ color: "#666", fontSize: "14px", marginBottom: "24px", lineHeight: 1.5 }}>
                    Enter a name for your new project to start the intelligence-driven requirement gathering process.
                </p>

                <input
                    placeholder="Project name"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                    autoFocus
                    style={{
                        marginBottom: "24px",
                        width: "100%", padding: "12px 16px",
                        borderRadius: "10px", border: "1.5px solid #eee",
                        outline: "none", fontSize: "15px", color: "black"
                    }}
                />

                <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                    <button
                        onClick={onClose}
                        style={{ background: "none", border: "none", color: "#999", fontSize: "14px", fontWeight: 600, cursor: "pointer", padding: "10px 20px" }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCreate}
                        disabled={!title.trim() || loading}
                        style={{
                            background: "black", color: "white",
                            border: "none", borderRadius: "10px",
                            padding: "10px 24px", fontSize: "14px", fontWeight: 700,
                            cursor: "pointer", opacity: (!title.trim() || loading) ? 0.4 : 1
                        }}
                    >
                        {loading ? "Creating…" : "Start Project"}
                    </button>
                </div>
            </div>
        </div>
    );
}
