import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import SidebarWrapper from "@/components/SidebarWrapper";
import NewSessionButton from "@/components/NewSessionButton";

export default async function TeamPage() {
    const session = await auth();

    // Security Guard: Only the admin email can access this page
    if (!session?.user?.id || session.user.email !== "s.dinesh@colorwhistle.com") {
        redirect("/dashboard");
    }

    // Fetch all users
    const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
    });

    // Grouping session states manually to guarantee accurate counts per user
    const statsPromises = users.map(async (user) => {
        const totalProjects = await prisma.prdSession.count({ where: { userId: user.id } });
        const completedProjects = await prisma.prdSession.count({ where: { userId: user.id, status: "completed" } });
        const inProgressProjects = totalProjects - completedProjects;

        return {
            ...user,
            stats: {
                total: totalProjects,
                completed: completedProjects,
                inProgress: inProgressProjects
            }
        };
    });

    const teamData = await Promise.all(statsPromises);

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
                        <span style={{ fontSize: "18px", fontWeight: 700 }}>Team Management</span>
                    </div>
                    <NewSessionButton />
                </div>

                <div style={{ padding: "40px" }}>
                    <div style={{ marginBottom: "32px" }}>
                        <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px", letterSpacing: "-0.5px" }}>
                            Registered Members
                        </h1>
                        <p style={{ color: "var(--brand-gray-400)", fontSize: "15px" }}>
                            Admin overview of all platform users and their project engagement.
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
                            gridTemplateColumns: "2.5fr 2fr 1fr 1fr 1fr",
                            padding: "16px 32px",
                            background: "#fafafa",
                            borderBottom: "1px solid var(--brand-gray-200)",
                        }}>
                            {["USER / EMAIL", "JOINED", "TOTAL", "COMPLETED", "IN PROGRESS"].map((h) => (
                                <div key={h} style={{ fontSize: "11px", fontWeight: 800, color: "var(--brand-gray-400)", letterSpacing: "0.8px" }}>
                                    {h}
                                </div>
                            ))}
                        </div>

                        {/* Rows */}
                        <div style={{ padding: "8px 0" }}>
                            {teamData.length === 0 ? (
                                <div style={{ padding: "80px 32px", textAlign: "center" }}>
                                    <div style={{ fontSize: "48px", marginBottom: "16px", color: "var(--brand-pink)" }}>❖</div>
                                    <div style={{ fontSize: "17px", fontWeight: 700, marginBottom: "8px" }}>No users found</div>
                                </div>
                            ) : (
                                teamData.map((user) => (
                                    <div key={user.id} style={{
                                        display: "grid",
                                        gridTemplateColumns: "2.5fr 2fr 1fr 1fr 1fr",
                                        padding: "16px 32px",
                                        borderBottom: "1px solid var(--brand-gray-200)",
                                        alignItems: "center",
                                    }}>
                                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                            <span style={{ fontSize: "15px", fontWeight: 600, color: "black" }}>
                                                {user.name || "Unknown User"}
                                            </span>
                                            <span style={{ fontSize: "13px", color: "var(--brand-gray-400)" }}>
                                                {user.email}
                                            </span>
                                        </div>

                                        <div style={{ fontSize: "14px", color: "#666" }}>
                                            {user.createdAt.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                                        </div>

                                        <div style={{ fontSize: "15px", fontWeight: 700, color: "black" }}>
                                            {user.stats.total}
                                        </div>

                                        <div style={{ fontSize: "14px", fontWeight: 600, color: "#0a5d3c" }}>
                                            {user.stats.completed}
                                        </div>

                                        <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--brand-pink)" }}>
                                            {user.stats.inProgress}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
