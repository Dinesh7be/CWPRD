import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const prisma = new PrismaClient()

async function main() {
    // 1. First find a project to delete
    const session = await prisma.prdSession.findFirst();

    if (!session) {
        console.log("No sessions found to delete");
        return;
    }

    console.log(`Found session to delete: ${session.id} - ${session.title}`);

    try {
        await prisma.prdSession.delete({
            where: { id: session.id }
        });
        console.log(`Successfully deleted session: ${session.id}`);
    } catch (e) {
        console.error("Failed to delete session:");
        console.error(e);
    }
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
