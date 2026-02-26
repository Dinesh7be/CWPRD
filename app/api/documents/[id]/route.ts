// app/api/documents/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireDocumentOwnership } from "@/lib/guards";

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
        await requireDocumentOwnership(id, session.user.id);
    } catch {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const doc = await prisma.document.findUnique({
        where: { id },
        include: {
            session: { select: { title: true } },
        },
    });

    if (!doc) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(doc);
}
