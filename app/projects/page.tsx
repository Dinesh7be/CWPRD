// app/projects/page.tsx
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import NewSessionButton from "@/components/NewSessionButton";
import SidebarWrapper from "@/components/SidebarWrapper";
import SessionTableRows from "@/components/SessionTableRows";

export default async function ProjectsPage() {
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

    const tableData = sessions.map((s: any) => ({
        id: s.id,
        title: s.title,
        status: s.status,
        createdAt: s.createdAt.toISOString(),
        _count: { messages: s._count.messages },
        document: s.document,
    }));

    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "white" }}>
            <SidebarWrapper />

            <main style={{ flex: 1, overflowY: "auto" }}>
                {/* Top bar */}
                <div style={{
                    height: "72px", background: "white",
                    borderBottom: "1px solid var(--brand-gray-200)",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "0 40px", position: "sticky", top: 0, zIndex: 10,
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ fontSize: "18px", fontWeight: 700 }}>Projects</span>
                    </div>
                    <NewSessionButton />
                </div>

                <div style={{ padding: "40px" }}>
                    <div style={{ marginBottom: "32px" }}>
                        <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px", letterSpacing: "-0.5px" }}>
                            Project History
                        </h1>
                        <p style={{ color: "var(--brand-gray-400)", fontSize: "15px" }}>
                            Manage and review your generated project workspaces.
                        </p>
                    </div>

                    <div style={{
                        background: "white", borderRadius: "16px",
                        border: "1px solid var(--brand-gray-200)",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.03)", overflow: "hidden",
                    }}>
                        {/* Table header */}
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "2.5fr 1.5fr 1.5fr 1fr",
                            padding: "16px 32px",
                            background: "#fafafa",
                            borderBottom: "1px solid var(--brand-gray-200)",
                        }}>
                            {["PROJECT NAME", "STATUS", "CREATED DATE", "ACTIONS"].map((h) => (
                                <div key={h} style={{ fontSize: "11px", fontWeight: 800, color: "var(--brand-gray-400)", letterSpacing: "0.8px" }}>
                                    {h}
                                </div>
                            ))}
                        </div>

                        {/* Rows */}
                        {sessions.length === 0 ? (
                            <div style={{ padding: "80px 32px", textAlign: "center" }}>
                                <div style={{ fontSize: "48px", marginBottom: "16px", color: "var(--brand-pink)" }}>▤</div>
                                <div style={{ fontSize: "17px", fontWeight: 700, marginBottom: "8px" }}>No projects found</div>
                                <p style={{ fontSize: "14px", color: "var(--brand-gray-400)", marginBottom: "24px" }}>
                                    Start your first requirements gathering session
                                </p>
                                <NewSessionButton />
                            </div>
                        ) : (
                            <SessionTableRows sessions={tableData} />
                        )}

                        {/* Pagination hint */}
                        {sessions.length > 0 && (
                            <div style={{
                                padding: "20px 32px", borderTop: "1px solid var(--brand-gray-200)",
                                display: "flex", justifyContent: "space-between", alignItems: "center",
                            }}>
                                <span style={{ fontSize: "12px", color: "var(--brand-gray-400)", fontWeight: 500 }}>
                                    SHOWING 1–{sessions.length} OF {sessions.length} PROJECTS
                                </span>
                                <div style={{ display: "flex", gap: "8px" }}>
                                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", cursor: "pointer" }}>&lt;</div>
                                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "black", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700 }}>1</div>
                                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", cursor: "pointer" }}>&gt;</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
