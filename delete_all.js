require('dotenv').config({ path: '.env.local' });
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const adminEmail = 's.dinesh@colorwhistle.com';

    const allUsers = await prisma.user.findMany();
    let deletedCount = 0;

    for (const user of allUsers) {
        if (user.email !== adminEmail) {
            await prisma.user.delete({
                where: { id: user.id }
            });
            console.log(`Deleted user: ${user.email}`);
            deletedCount++;
        }
    }

    console.log(`Cleanup complete. Deleted ${deletedCount} users. Only ${adminEmail} remains.`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
