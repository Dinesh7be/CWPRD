"use client";
// components/SessionTableRows.tsx
import Link from "next/link";

type Session = {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    _count: { messages: number };
    document: { id: string } | null;
};

export default function SessionTableRows({ sessions }: { sessions: Session[] }) {
    if (sessions.length === 0) return null;

    return (
        <>
            {sessions.map((s, idx) => (
                <div
                    key={s.id}
                    style={{
                        display: "grid",
                        gridTemplateColumns: "2.5fr 1.5fr 1.5fr 1fr",
                        padding: "20px 32px",
                        borderBottom: idx < sessions.length - 1 ? "1px solid #efefef" : "none",
                        alignItems: "center",
                        transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = "#fcfcfc"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
                >
                    {/* Project name */}
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{
                            width: "36px", height: "36px", borderRadius: "10px", flexShrink: 0,
                            background: "#fdf2f2", display: "flex", alignItems: "center",
                            justifyContent: "center", fontSize: "16px",
                        }}>📄</div>
                        <span style={{ fontSize: "15px", fontWeight: 600, color: "black" }}>{s.title}</span>
                    </div>

                    {/* Status */}
                    <div>
                        <span style={{
                            fontSize: "10px", fontWeight: 800, padding: "4px 12px", borderRadius: "8px",
                            background: s.status === "completed" ? "#e6f9f1" : "#fffbeb",
                            color: s.status === "completed" ? "#0a5d3c" : "#92400e",
                            textTransform: "uppercase" as const, letterSpacing: "0.5px",
                        }}>
                            {s.status === "completed" ? "ACTIVE" : "DRAFT"}
                        </span>
                    </div>

                    {/* Created date */}
                    <div style={{ fontSize: "14px", color: "#666", fontWeight: 500 }}>
                        {new Date(s.createdAt).toLocaleDateString("en-US", {
                            month: "short", day: "numeric", year: "numeric",
                        })}
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                        {s.status === "completed" ? (
                            <Link
                                href={`/document/${s.document?.id || ""}`}
                                style={{
                                    fontSize: "13px", fontWeight: 700, color: "black",
                                    textDecoration: "none", display: "flex", alignItems: "center", gap: "6px",
                                    background: "transparent", border: "none", cursor: "pointer", opacity: 0.8,
                                    transition: "opacity 0.2s"
                                }}
                                onMouseEnter={e => e.currentTarget.style.opacity = "1"}
                                onMouseLeave={e => e.currentTarget.style.opacity = "0.8"}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                View
                            </Link>
                        ) : (
                            <Link
                                href={`/session/${s.id}`}
                                style={{
                                    fontSize: "13px", fontWeight: 700, color: "black",
                                    textDecoration: "none", display: "flex", alignItems: "center", gap: "6px",
                                    background: "transparent", border: "none", cursor: "pointer", opacity: 0.8,
                                    transition: "opacity 0.2s"
                                }}
                                onMouseEnter={e => e.currentTarget.style.opacity = "1"}
                                onMouseLeave={e => e.currentTarget.style.opacity = "0.8"}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                Edit
                            </Link>
                        )}
                        <button
                            onClick={async () => {
                                if (confirm("Are you sure you want to delete this project? This cannot be undone.")) {
                                    const res = await fetch(`/api/sessions/${s.id}/delete`, { method: 'DELETE' });
                                    if (res.ok) {
                                        window.location.reload();
                                    } else {
                                        alert("Failed to delete project");
                                    }
                                }
                            }}
                            style={{
                                fontSize: "13px", fontWeight: 700, color: "#dc2626",
                                background: "transparent", border: "none", cursor: "pointer",
                                display: "flex", alignItems: "center", gap: "6px", opacity: 0.8,
                                transition: "opacity 0.2s"
                            }}
                            onMouseEnter={e => e.currentTarget.style.opacity = "1"}
                            onMouseLeave={e => e.currentTarget.style.opacity = "0.8"}
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            Delete
                        </button>
                    </div>
                </div>
            ))}
        </>
    );
}
