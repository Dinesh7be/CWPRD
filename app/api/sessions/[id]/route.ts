// app/api/sessions/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOwnership } from "@/lib/guards";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    try {
        await requireOwnership(id, session.user.id);
    } catch {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const prdSession = await prisma.prdSession.findUnique({
        where: { id },
        include: {
            messages: { orderBy: { createdAt: "asc" } },
            document: { select: { id: true } },
        },
    });

    if (!prdSession) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Derive completed categories from message history
    // (The AI reports these — we'll return what we stored)
    return NextResponse.json({
        ...prdSession,
        messages: prdSession.messages.map((m) => ({
            role: m.role,
            content: m.content,
        })),
        completedCategories: [],
    });
}
