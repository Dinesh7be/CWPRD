// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BA_SYSTEM_PROMPT } from "@/lib/openai";
import { requireOwnership } from "@/lib/guards";
import { z } from "zod";

const chatSchema = z.object({
    sessionId: z.string().min(1),
    content: z.string().min(1).max(5000),
});

// Simple in-memory rate limiter (per user, per process)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute
    const maxRequests = 20;

    const entry = rateLimitMap.get(userId);
    if (!entry || now > entry.resetAt) {
        rateLimitMap.set(userId, { count: 1, resetAt: now + windowMs });
        return true;
    }
    if (entry.count >= maxRequests) return false;
    entry.count++;
    return true;
}

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate limit check
    if (!checkRateLimit(session.user.id)) {
        return NextResponse.json(
            { error: "Too many requests. Please wait a moment." },
            { status: 429 }
        );
    }

    const body = await req.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { sessionId, content } = parsed.data;

    // Row-level security: ensure session belongs to this user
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

    // Save user message
    await prisma.message.create({
        data: { sessionId, role: "user", content },
    });

    // Load full conversation history
    const messages = await prisma.message.findMany({
        where: { sessionId },
        orderBy: { createdAt: "asc" },
    });

    // Call OpenAI with retry logic
    let aiResponse: string | null = null;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const completion = await dynamicOpenai.chat.completions.create({
                model: "gpt-4o",
                messages: [
                    { role: "system", content: BA_SYSTEM_PROMPT },
                    ...messages.map((m) => ({
                        role: m.role as "user" | "assistant",
                        content: m.content,
                    })),
                ],
                temperature: 0.7,
                max_tokens: 1000,
                response_format: { type: "json_object" },
            });

            aiResponse = completion.choices[0]?.message?.content ?? null;
            break;
        } catch (err: unknown) {
            lastError = err as Error;
            const status = (err as { status?: number }).status;

            // Handle invalid key specifically
            if (status === 401) {
                return NextResponse.json({ error: "Invalid OpenAI API Key. Please check your Settings." }, { status: 401 });
            }

            if (status === 429 || status === 503) {
                const delay = attempt * 1000;
                await new Promise((r) => setTimeout(r, delay));
                continue;
            }
            break;
        }
    }

    if (!aiResponse) {
        return NextResponse.json(
            {
                error:
                    lastError?.message?.includes("429")
                        ? "High demand right now. Please retry in a moment."
                        : "AI service temporarily unavailable. Please try again.",
            },
            { status: 503 }
        );
    }

    // Parse AI JSON response
    let parsed2: { reply: string; completed_categories: string[]; interview_complete: boolean };
    try {
        parsed2 = JSON.parse(aiResponse);
    } catch {
        // Fallback if AI returns non-JSON
        parsed2 = {
            reply: aiResponse,
            completed_categories: [],
            interview_complete: false,
        };
    }

    // Save assistant message
    await prisma.message.create({
        data: { sessionId, role: "assistant", content: parsed2.reply },
    });

    // If interview complete, mark session as completed
    if (parsed2.interview_complete) {
        await prisma.prdSession.update({
            where: { id: sessionId },
            data: { status: "completed" },
        });
    } else {
        // Update updatedAt timestamp
        await prisma.prdSession.update({
            where: { id: sessionId },
            data: { updatedAt: new Date() },
        });
    }

    return NextResponse.json({
        reply: parsed2.reply,
        completedCategories: parsed2.completed_categories ?? [],
        interviewComplete: parsed2.interview_complete ?? false,
    });
}
