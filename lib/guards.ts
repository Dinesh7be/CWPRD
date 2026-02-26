// lib/guards.ts
import { prisma } from "./prisma";

/**
 * Ensures the sessionId belongs to the given userId.
 * Throws UNAUTHORIZED if not — call this in every API route that touches a session.
 */
export async function requireOwnership(sessionId: string, userId: string) {
    const session = await prisma.prdSession.findFirst({
        where: { id: sessionId, userId },
    });
    if (!session) {
        throw new Error("UNAUTHORIZED");
    }
    return session;
}

/**
 * Ensures the documentId belongs to the given userId.
 */
export async function requireDocumentOwnership(documentId: string, userId: string) {
    const doc = await prisma.document.findFirst({
        where: { id: documentId, userId },
    });
    if (!doc) {
        throw new Error("UNAUTHORIZED");
    }
    return doc;
}
