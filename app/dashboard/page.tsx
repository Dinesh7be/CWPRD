// app/dashboard/page.tsx
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import NewSessionButton from "@/components/NewSessionButton";
import SidebarWrapper from "@/components/SidebarWrapper";
import SessionTableRows from "@/components/SessionTableRows";

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    const sessions = await prisma.prdSession.findMany({
        where: { userId: session.user.id },
        orderBy: { updatedAt: "desc" },
        include: {
            document: { select: { id: true } },
            _count: { select: { messages: true } },
        },
    });

    // Renamed to 'recentProjects' and limit to 5
    const recentProjects = sessions.slice(0, 5).map((s: any) => ({
        id: s.id,
        title: s.title,
        status: s.status,
        createdAt: s.createdAt.toISOString(),
        _count: { messages: s._count.messages },
        document: s.document,
    }));

    const stats = [
        { label: "Total Projects", value: sessions.length, icon: "📁", color: "black" },
        { label: "Completed", value: sessions.filter((s: any) => s.status === "completed").length, icon: "✅", color: "#0a5d3c" },
        { label: "In Progress", value: sessions.filter((s: any) => s.status !== "completed").length, icon: "🔄", color: "var(--brand-pink)" },
    ];

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#fcfcfc" }}>
            <SidebarWrapper />

            <main style={{ flex: 1, overflowY: "auto" }}>
                {/* Top bar */}
                <div style={{
                    height: "72px", background: "white",
                    borderBottom: "1px solid var(--brand-gray-200)",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "0 40px", position: "sticky", top: 0, zIndex: 10,
                }}>
                    <h2 style={{ fontSize: "16px", fontWeight: 700 }}>Dashboard</h2>
                    <NewSessionButton />
                </div>

                <div style={{ padding: "40px 60px" }}>
                    <div style={{ marginBottom: "48px" }}>
                        <div style={{
                            display: "inline-block",
                            background: "rgba(229, 126, 127, 0.1)",
                            padding: "6px 16px",
                            borderRadius: "100px",
                            color: "var(--brand-pink)",
                            fontSize: "12px",
                            fontWeight: 700,
                            marginBottom: "16px"
                        }}>
                            PREMIUM ENTERPRISE
                        </div>
                        <h1 style={{ fontSize: "36px", fontWeight: 800, marginBottom: "12px", letterSpacing: "-1px", color: "#000" }}>
                            Welcome back, {session?.user?.name?.split(" ")[0] || "User"}
                        </h1>
                        <p style={{ color: "#777", fontSize: "16px", maxWidth: "600px", lineHeight: 1.6 }}>
                            Your intelligence-driven requirement workspace is ready. Access your analytics and recent documentation below.
                        </p>
                    </div>

                    {/* Stats cards with glassmorphism feel */}
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                        gap: "32px",
                        marginBottom: "64px",
                    }}>
                        {stats.map((s: any) => (
                            <div key={s.label} style={{
                                background: "white", borderRadius: "24px",
                                border: "1px solid #f0f0f0", padding: "32px",
                                boxShadow: "0 10px 30px rgba(0,0,0,0.02)",
                                position: "relative",
                                overflow: "hidden",
                                transition: "transform 0.2s ease",
                            }}>
                                {/* Removed large background icon */}

                                <div style={{ fontSize: "14px", color: "#888", fontWeight: 600, marginBottom: "20px", textTransform: "uppercase", letterSpacing: "1px" }}>{s.label}</div>
                                <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                                    <div style={{ fontSize: "48px", fontWeight: 900, color: s.color, letterSpacing: "-2px" }}>{s.value}</div>
                                    <div style={{ fontSize: "14px", color: "#aaa", fontWeight: 500 }}>units</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Projects Section */}
                    <div style={{
                        background: "white",
                        borderRadius: "32px",
                        border: "1px solid #f0f0f0",
                        boxShadow: "0 20px 50px rgba(0,0,0,0.03)",
                        overflow: "hidden"
                    }}>
                        <div style={{
                            padding: "32px 40px",
                            borderBottom: "1px solid #f0f0f0",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        }}>
                            <div>
                                <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#000" }}>Recent Projects</h3>
                            </div>
                            <a href="/projects" style={{
                                fontSize: "14px",
                                color: "var(--brand-pink)",
                                fontWeight: 700,
                                textDecoration: "none",
                                background: "rgba(229, 126, 127, 0.05)",
                                padding: "10px 20px",
                                borderRadius: "12px",
                                transition: "all 0.2s ease"
                            }}>
                                View Archive
                            </a>
                        </div>

                        {/* Restored Table Header */}
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "2.5fr 1.5fr 1.5fr 1fr",
                            padding: "16px 40px",
                            background: "#fafafa",
                            borderBottom: "1px solid #f0f0f0",
                        }}>
                            {["PROJECT NAME", "STATUS", "CREATED DATE", "ACTIONS"].map((h) => (
                                <div key={h} style={{ fontSize: "11px", fontWeight: 800, color: "#aaa", letterSpacing: "0.8px" }}>
                                    {h}
                                </div>
                            ))}
                        </div>

                        <div style={{ padding: "8px 0" }}>
                            {sessions.length === 0 ? (
                                <div style={{ padding: "80px 40px", textAlign: "center", color: "#ccc" }}>
                                    <div style={{ fontSize: "40px", marginBottom: "16px", color: "var(--brand-pink)" }}>▤</div>
                                    <p style={{ fontWeight: 600 }}>No projects deployed yet</p>
                                </div>
                            ) : (
                                <SessionTableRows sessions={recentProjects} />
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
