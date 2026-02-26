// app/api/sessions/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
    title: z.string().min(1).max(200),
});

// POST /api/sessions — create a new PRD session
export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const prdSession = await prisma.prdSession.create({
        data: {
            title: parsed.data.title,
            userId: session.user.id,
        },
    });

    return NextResponse.json(prdSession, { status: 201 });
}

// GET /api/sessions — list all sessions for the current user
export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sessions = await prisma.prdSession.findMany({
        where: { userId: session.user.id },
        orderBy: { updatedAt: "desc" },
        include: {
            document: { select: { id: true } },
            _count: { select: { messages: true } },
        },
    });

    return NextResponse.json(sessions);
}
