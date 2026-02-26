"use client";
// components/Sidebar.tsx
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import NewProjectModal from "./NewProjectModal";

export default function Sidebar() {
    const path = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const [modalOpen, setModalOpen] = useState(false);

    const initials = session?.user?.name
        ? session.user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
        : "?";

    const menuItems = [
        { href: "/dashboard", icon: "▢", label: "Dashboard" },
        { href: "/projects", icon: "▤", label: "Projects" },
        ...(session?.user?.email === "s.dinesh@colorwhistle.com"
            ? [{ href: "/team", icon: "❖", label: "Team" }]
            : []),
        { href: "/settings", icon: "⚙", label: "Settings" },
    ];

    return (
        <aside style={{
            width: "280px", minWidth: "280px", height: "100vh",
            background: "#000", color: "white",
            display: "flex", flexDirection: "column",
            position: "sticky", top: 0,
            borderRight: "1px solid #1a1a1a",
            paddingTop: "24px",
            zIndex: 1001,
        }}>
            {/* Logo */}
            <div style={{ padding: "0 32px 16px" }}>
                <div style={{ fontSize: "20px", fontWeight: 800, letterSpacing: "-0.5px", display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "36px", height: "36px", background: "var(--brand-pink)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span style={{ fontSize: "14px", color: "white", fontWeight: 900 }}>AI</span>
                    </div>
                    Specify.ai
                </div>
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, padding: "0 12px" }}>
                {menuItems.map((item) => {
                    const active = path === item.href;
                    return (
                        <Link key={item.label} href={item.href} style={{
                            display: "flex", alignItems: "center", gap: "12px",
                            padding: "14px 24px", textDecoration: "none",
                            fontSize: "15px", fontWeight: active ? 700 : 500,
                            color: active ? "white" : "#999", // White text for active labels
                            background: active ? "#111" : "transparent",
                            borderRadius: "12px",
                            marginBottom: "8px",
                            transition: "all 0.2s ease",
                            borderLeft: active ? "3px solid var(--brand-pink)" : "3px solid transparent", // Ticker pink border
                            borderTop: active ? "1px solid #1a1a1a" : "1px solid transparent",
                            borderRight: active ? "1px solid #1a1a1a" : "1px solid transparent",
                            borderBottom: active ? "1px solid #1a1a1a" : "1px solid transparent",
                        }}>
                            <span style={{
                                fontSize: "20px",
                                color: active ? "var(--brand-pink)" : "inherit", // Pink icon for active
                                width: "24px", textAlign: "center"
                            }}>
                                {item.icon}
                            </span>
                            <span style={{ flex: 1 }}>{item.label}</span>
                            {active && <span style={{ fontSize: "14px", color: "var(--brand-pink)" }}>→</span>}
                        </Link>
                    );
                })}

                {/* + New Project Trigger */}
                <button
                    onClick={() => setModalOpen(true)}
                    style={{
                        width: "100%",
                        display: "flex", alignItems: "center", gap: "12px",
                        padding: "14px 24px", border: "none",
                        background: "transparent", cursor: "pointer",
                        fontSize: "15px", fontWeight: 700,
                        color: "var(--brand-pink)",
                        borderRadius: "12px",
                        marginBottom: "8px",
                        textAlign: "left"
                    }}>
                    <span style={{ fontSize: "22px", width: "24px", textAlign: "center" }}>+</span>
                    New Project
                </button>
            </nav>

            {/* User card at the bottom */}
            <div style={{ borderTop: "1px solid #111", padding: "20px" }}>
                <div style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "14px", background: "#0a0a0a", borderRadius: "14px",
                    border: "1px solid #111"
                }}>
                    <div style={{
                        width: "44px", height: "44px", borderRadius: "50%",
                        background: "#222", border: "1px solid #333",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "15px", fontWeight: 700, color: "var(--brand-pink)", flexShrink: 0,
                    }}>
                        {initials}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "14px", fontWeight: 600, color: "white", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {session?.user?.name || session?.user?.email?.split('@')[0] || "User"}
                        </div>
                        <div style={{ fontSize: "11px", color: "#666", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {session?.user?.email ?? ""}
                        </div>
                    </div>
                    <button onClick={() => signOut({ callbackUrl: "/login" })} title="Logout" style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: "#666", fontSize: "20px", padding: "4px",
                        transition: "color 0.2s"
                    }}
                        onMouseEnter={(e) => e.currentTarget.style.color = "var(--brand-pink)"}
                        onMouseLeave={(e) => e.currentTarget.style.color = "#666"}
                    >
                        ↪
                    </button>
                </div>
            </div>

            {/* Global Modal */}
            <NewProjectModal open={modalOpen} onClose={() => setModalOpen(false)} />
        </aside>
    );
}
