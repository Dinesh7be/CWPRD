"use client";
// app/session/[id]/page.tsx — Whistle-inspired redesign

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Sidebar from "@/components/Sidebar";

const STEPS = [
    { key: "goals", label: "Goals" },
    { key: "scope", label: "Scope" },
    { key: "stakeholders", label: "Stakeholders" },
    { key: "timeline", label: "Timeline" },
    { key: "constraints", label: "Constraints" },
    { key: "technical", label: "Technical" },
    { key: "success", label: "Success Criteria" },
];

type Message = { role: "user" | "assistant"; content: string };

export default function SessionPage() {
    const { id } = useParams<{ id: string }>();
    const { data: session } = useSession();
    const router = useRouter();
    const bottomRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [completed, setCompleted] = useState<string[]>([]);
    const [done, setDone] = useState(false);
    const [compiling, setCompiling] = useState(false);
    const [title, setTitle] = useState("Discovery Phase");
    const [initialising, setInit] = useState(true);
    const [toast, setToast] = useState<string | null>(null);
    const kicked = useRef(false);

    // Derived stats
    const currentStepIdx = STEPS.findIndex((s) => !completed.includes(s.key));
    const activeStep = STEPS[currentStepIdx] ?? STEPS[STEPS.length - 1];
    const progressPercent = Math.round((completed.length / STEPS.length) * 100);

    useEffect(() => {
        fetch(`/api/sessions/${id}`)
            .then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); })
            .then((data) => {
                setTitle(data.title ?? "Discovery Phase");
                const msgs: Message[] = data.messages ?? [];
                setMessages(msgs);
                setCompleted(data.completedCategories ?? []);
                setDone(data.status === "completed");
                setInit(false);
                if (msgs.length === 0 && !kicked.current) {
                    kicked.current = true;
                    sendMessage("Hello, I'm ready to start.", true);
                }
            })
            .catch((err) => {
                console.error(err);
                setInit(false);
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    function showToast(msg: string) {
        setToast(msg);
        setTimeout(() => setToast(null), 4000);
    }

    async function sendMessage(content: string, silent = false) {
        if (!silent) setMessages((prev) => [...prev, { role: "user", content }]);
        setLoading(true);
        setInput("");

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId: id, content }),
            });
            if (res.status === 429) {
                showToast("Too many messages - please wait a moment.");
                setLoading(false);
                return;
            }
            if (!res.ok) {
                const e = await res.json().catch(() => ({}));
                showToast(e.error ?? "Something went wrong.");
                setLoading(false);
                return;
            }
            const data = await res.json();
            setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
            setCompleted(data.completedCategories ?? []);
            setDone(data.interviewComplete ?? false);
        } catch {
            showToast("Network error. Please check your connection.");
        }

        setLoading(false);
        inputRef.current?.focus();
    }

    async function handleCompile() {
        setCompiling(true);
        try {
            const res = await fetch("/api/compile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId: id }),
            });
            if (!res.ok) {
                const e = await res.json().catch(() => ({}));
                showToast(e.error ?? "Compilation failed.");
                setCompiling(false);
                return;
            }
            const data = await res.json();
            router.push(`/document/${data.documentId}`);
        } catch {
            showToast("Network error.");
            setCompiling(false);
        }
    }

    function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (input.trim() && !loading) sendMessage(input.trim());
        }
    }

    const visibleMessages = messages.filter(
        (m) => !(m.role === "user" && m.content === "Hello, I'm ready to start.")
    );

    if (initialising) return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <Sidebar />
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ textAlign: "center" }}>
                    <div style={{ width: "36px", height: "36px", margin: "0 auto 12px", borderRadius: "50%", border: "3px solid var(--brand-gray-200)", borderTopColor: "var(--brand-pink)", animation: "spin 0.8s linear infinite" }} />
                    <p style={{ color: "#666", fontSize: "14px" }}>Loading workspace…</p>
                </div>
            </div>
        </div>
    );

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "white" }}>
            <style>{`
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes bounce { 0%,60%,100% { transform:translateY(0); } 30% { transform:translateY(-6px); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        .msg-row { animation: fadeIn 0.3s ease forwards; }
      `}</style>

            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

                {/* Top Header Section */}
                <header style={{
                    padding: "16px 40px",
                    borderBottom: "1px solid var(--brand-gray-200)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "white",
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                        <div style={{ width: "40px", height: "40px", background: "#f5f5f5", border: "1px solid #eee", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>▢</div>
                        <div>
                            <div style={{ fontSize: "16px", fontWeight: 700, color: "black" }}>{title}</div>
                            <div style={{ fontSize: "12px", color: "#999", marginTop: "2px" }}>Requirement Definition</div>
                        </div>
                    </div>

                    {/* Progress Section */}
                    <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                        <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: "12px", color: "#666", fontWeight: 600 }}>Step {Math.min(completed.length + 1, STEPS.length)} of {STEPS.length}</div>
                            <div style={{ fontSize: "10px", color: "#999", marginTop: "2px", fontWeight: 500 }}>{activeStep.label}</div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <div style={{ fontSize: "11px", fontWeight: 800, color: "black", width: "80px", textAlign: "right" }}>{progressPercent}% COMPLETE</div>
                            <div style={{ width: "120px", height: "6px", background: "#f0f0f0", borderRadius: "10px", overflow: "hidden" }}>
                                <div style={{ height: "100%", background: "#e57e7f", width: `${progressPercent}%`, transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)" }} />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Chat Messages */}
                <div style={{ flex: 1, overflowY: "auto", padding: "40px 0", display: "flex", flexDirection: "column", gap: "32px" }}>
                    <div style={{ maxWidth: "100%", padding: "0 40px", margin: "0", width: "100%", display: "flex", flexDirection: "column", gap: "32px" }}>
                        {visibleMessages.length === 0 && (
                            <div style={{ textAlign: "center", padding: "60px 0", color: "#ccc" }}>
                                Waiting for initial response...
                            </div>
                        )}

                        {visibleMessages.map((msg, i) => (
                            <div key={i} className="msg-row" style={{
                                display: "flex",
                                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                                gap: "16px",
                                alignItems: "flex-start",
                                width: "100%"
                            }}>
                                {/* Standardized Avatar Style */}
                                <div style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "8px",
                                    background: msg.role === "assistant" ? "var(--brand-pink)" : "#333",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0
                                }}>
                                    {msg.role === "assistant" ? (
                                        <span style={{ fontSize: "13px", fontWeight: 800, color: "white" }}>CW</span>
                                    ) : (
                                        <span style={{ fontSize: "14px", fontWeight: 800, color: "white" }}>
                                            {session?.user?.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase() || "UN"}
                                        </span>
                                    )}
                                </div>

                                {/* Message Content */}
                                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", minWidth: 0 }}>
                                    <div style={{ fontSize: "10px", fontWeight: 800, color: "#aaa", marginBottom: "8px", letterSpacing: "1px", textTransform: "uppercase" }}>
                                        {msg.role === "assistant" ? "AI PROJECT STRATEGIST" : "USER"}
                                    </div>
                                    <div style={{
                                        padding: "20px 24px",
                                        background: msg.role === "user" ? "black" : "#f8f9fa",
                                        color: msg.role === "user" ? "white" : "black",
                                        borderRadius: msg.role === "user" ? "20px 20px 4px 20px" : "4px 20px 20px 20px",
                                        fontSize: "15px",
                                        lineHeight: "1.6",
                                        whiteSpace: "pre-wrap",
                                        boxShadow: msg.role === "assistant" ? "0 2px 10px rgba(0,0,0,0.02)" : "none",
                                        border: msg.role === "assistant" ? "1px solid #eee" : "none",
                                        width: "fit-content",
                                        maxWidth: "90%",
                                        wordBreak: "break-word"
                                    }}>
                                        {msg.content}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {loading && (
                            <div className="msg-row" style={{ display: "flex", gap: "16px", alignItems: "flex-start", width: "100%" }}>
                                <div style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "8px",
                                    background: "var(--brand-pink)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0
                                }}>
                                    <span style={{ fontSize: "13px", fontWeight: 800, color: "white" }}>CW</span>
                                </div>
                                <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                                    <div style={{ fontSize: "10px", fontWeight: 800, color: "#aaa", marginBottom: "8px", letterSpacing: "1px", textTransform: "uppercase" }}>AI PROJECT STRATEGIST</div>
                                    <div style={{
                                        padding: "20px 24px",
                                        background: "#f8f9fa",
                                        borderRadius: "4px 20px 20px 20px",
                                        border: "1px solid #eee",
                                        color: "#666",
                                        fontSize: "14px",
                                        fontStyle: "italic",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        width: "fit-content"
                                    }}>
                                        Thinking... analyzing requirements for {title.toLowerCase()}...
                                        <div style={{ display: "flex", gap: "3px" }}>
                                            {[0, 1, 2].map(dot => (
                                                <div key={dot} style={{ width: "3px", height: "3px", borderRadius: "50%", background: "#e57e7f", animation: `bounce 1s infinite ${dot * 0.2}s` }} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={bottomRef} style={{ height: "40px" }} />
                    </div>
                </div>

                {/* Input & Footer Actions */}
                <footer style={{
                    borderTop: "1px solid var(--brand-gray-200)",
                    padding: "24px 40px",
                    background: "white",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                }}>
                    <div style={{ maxWidth: "100%", margin: "0 auto", width: "100%" }}>
                        {!done ? (
                            <div style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                background: "#f9f9f9",
                                border: "1.5px solid #eee",
                                borderRadius: "16px",
                                padding: "12px 16px",
                                transition: "border-color 0.2s ease",
                                boxShadow: "inset 0 1px 4px rgba(0,0,0,0.01)"
                            }}
                                onFocus={(e) => e.currentTarget.style.borderColor = "black"}
                                onBlur={(e) => e.currentTarget.style.borderColor = "#eee"}
                            >
                                <textarea
                                    ref={inputRef}
                                    style={{
                                        flex: 1, border: "none", outline: "none", background: "transparent",
                                        fontSize: "15px", fontWeight: 500, color: "black",
                                        resize: "none", minHeight: "24px", maxHeight: "120px",
                                        padding: "8px 0",
                                    }}
                                    placeholder="Type your response here..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKey}
                                    rows={1}
                                    disabled={loading}
                                />
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <button
                                        onClick={() => { if (input.trim() && !loading) sendMessage(input.trim()); }}
                                        disabled={!input.trim() || loading}
                                        style={{
                                            background: "black",
                                            color: "white",
                                            border: "none",
                                            width: "40px",
                                            height: "40px",
                                            borderRadius: "50%",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            cursor: "pointer",
                                            opacity: (!input.trim() || loading) ? 0.3 : 1,
                                            transition: "all 0.2s ease",
                                            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                                            padding: 0,
                                        }}
                                        title="Send message"
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="5" y1="12" x2="19" y2="12"></line>
                                            <polyline points="12 5 19 12 12 19"></polyline>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                padding: "24px", background: "black", borderRadius: "16px", color: "white",
                                display: "flex", alignItems: "center", justifyContent: "space-between",
                                boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                            }}>
                                <div>
                                    <div style={{ fontSize: "18px", fontWeight: 800 }}>Requirements Gathering Complete! 🎉</div>
                                    <div style={{ fontSize: "13px", color: "#888", marginTop: "4px" }}>
                                        This project's requirements have been finalized and the document is ready.
                                    </div>
                                </div>
                                <button
                                    onClick={() => router.push('/dashboard')}
                                    style={{
                                        background: "#e57e7f", color: "white", border: "none", borderRadius: "10px",
                                        padding: "14px 28px", fontSize: "14px", fontWeight: 800, cursor: "pointer",
                                        transition: "transform 0.2s"
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                >
                                    BACK TO DASHBOARD
                                </button>
                            </div>
                        )}

                        <div style={{ marginTop: "16px", textAlign: "center", fontSize: "11px", color: "#999", fontWeight: 500 }}>
                            Describe your project features in detail for better results.
                        </div>
                    </div>
                </footer>

            </div>

            {/* Toast Overlay */}
            {toast && (
                <div style={{
                    position: "fixed", bottom: "32px", right: "32px", zIndex: 100,
                    background: "#111", color: "white", padding: "12px 24px", borderRadius: "12px",
                    boxShadow: "0 10px 40px rgba(0,0,0,0.2)", fontSize: "14px", fontWeight: 600,
                    animation: "fadeIn 0.3s ease"
                }}>
                    {toast}
                </div>
            )}
        </div>
    );
}
