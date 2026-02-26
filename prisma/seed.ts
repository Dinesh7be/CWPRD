// prisma/seed.ts — create test users
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding test users...");

    const users = [
        { name: "Admin User", email: "admin@colorwhistle.com", password: "Test@1234" },
        { name: "PM Demo", email: "pm@colorwhistle.com", password: "Test@1234" },
        { name: "Client Demo", email: "client@colorwhistle.com", password: "Test@1234" },
    ];

    for (const u of users) {
        const hashed = await bcrypt.hash(u.password, 12);
        const created = await prisma.user.upsert({
            where: { email: u.email },
            update: {},
            create: { name: u.name, email: u.email, password: hashed },
        });
        console.log(`  ✅  ${created.email}  (id: ${created.id})`);
    }

    console.log("\n✅ Done! Login credentials:");
    console.log("   admin@colorwhistle.com  /  Test@1234");
    console.log("   pm@colorwhistle.com     /  Test@1234");
    console.log("   client@colorwhistle.com /  Test@1234");
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
