const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const emailsToDelete = [
        'dinesh7be@gmail.com',
        'vannaoodhal@gmail.com',
        'dinesh.s.colorwhistle@gmail.com'
    ];

    for (const email of emailsToDelete) {
        try {
            await prisma.user.delete({
                where: { email }
            });
            console.log(`Deleted user: ${email}`);
        } catch (err) {
            console.log(`Could not delete user ${email} (might not exist)`);
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
