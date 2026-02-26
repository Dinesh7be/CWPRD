// app/api/compile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FRD_COMPILE_PROMPT } from "@/lib/openai";
import { requireOwnership } from "@/lib/guards";
import { z } from "zod";

const schema = z.object({
    sessionId: z.string().min(1),
});

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { sessionId } = parsed.data;

    // Row-level security
    try {
        await requireOwnership(sessionId, session.user.id);
    } catch {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Retrieve User API Key
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { openaiKey: true }
    });

    if (!user?.openaiKey) {
        return NextResponse.json(
            { error: "OpenAI API Key not configured. Please add it in Settings." },
            { status: 400 }
        );
    }

    // Instantiate client dynamically
    const OpenAIClientResult = await import("openai");
    const OpenAIClient = OpenAIClientResult.default;
    const dynamicOpenai = new OpenAIClient({ apiKey: user.openaiKey });

    // Load all messages
    const messages = await prisma.message.findMany({
        where: { sessionId },
        orderBy: { createdAt: "asc" },
    });

    if (messages.length === 0) {
        return NextResponse.json({ error: "No messages found in session" }, { status: 400 });
    }

    // Format conversation for the prompt
    const conversation = messages
        .map((m) => `${m.role === "user" ? "PM/Client" : "Business Analyst"}: ${m.content}`)
        .join("\n\n");

    // Call OpenAI to compile FRD (with retry)
    let frdContent: string | null = null;

    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const completion = await dynamicOpenai.chat.completions.create({
                model: "gpt-4o",
                messages: [
                    {
                        role: "user",
                        content: FRD_COMPILE_PROMPT(conversation),
                    },
                ],
                temperature: 0.3,
                max_tokens: 4000,
            });

            frdContent = completion.choices[0]?.message?.content ?? null;
            break;
        } catch (err: unknown) {
            const status = (err as { status?: number }).status;

            if (status === 401) {
                return NextResponse.json({ error: "Invalid OpenAI API Key. Please check your Settings." }, { status: 401 });
            }

            if (status === 429 || status === 503) {
                await new Promise((r) => setTimeout(r, attempt * 1500));
                continue;
            }
            break;
        }
    }

    if (!frdContent) {
        return NextResponse.json(
            { error: "Failed to compile document. Please try again." },
            { status: 503 }
        );
    }

    // Check if document already exists → version it
    const existing = await prisma.document.findUnique({ where: { sessionId } });

    let document;
    if (existing) {
        document = await prisma.document.update({
            where: { sessionId },
            data: {
                content: frdContent,
                version: existing.version + 1,
                updatedAt: new Date(),
            },
        });
    } else {
        document = await prisma.document.create({
            data: {
                sessionId,
                userId: session.user.id,
                content: frdContent,
            },
        });
    }

    // Mark session completed
    await prisma.prdSession.update({
        where: { id: sessionId },
        data: { status: "completed" },
    });

    return NextResponse.json({ documentId: document.id, content: frdContent });
}
