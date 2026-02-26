// app/api/settings/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const settingsSchema = z.object({
    openaiKey: z.string().optional(),
});

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { openaiKey: true }
        });

        // Only return the fact that a key exists, or part of it, for security on frontend (optional)
        // Or return the full key if they need to see it to edit it. We'll return it so they can see.
        return NextResponse.json({ openaiKey: user?.openaiKey || "" }, { status: 200 });
    } catch (error) {
        console.error("Error fetching settings:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const parsed = settingsSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
        }

        const { openaiKey } = parsed.data;

        await prisma.user.update({
            where: { id: session.user.id },
            data: { openaiKey: openaiKey || null } // Allow clearing the key
        });

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (error) {
        console.error("Error saving settings:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
