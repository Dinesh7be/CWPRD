import { execSync } from 'child_process';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

try {
    console.log("Pushing database schema changes...");
    execSync('npx prisma db push', { stdio: 'inherit', env: { ...process.env } });
    console.log("Done.");
} catch (e) {
    console.error(e);
    process.exit(1);
}
