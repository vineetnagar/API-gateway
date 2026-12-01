import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/passwordService.js";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL;
  const password = process.env.INITIAL_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("Initial admin credentials are missing.");
  }

  const passwordHash = await hashPassword(password);

  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  console.log("Initial admin created/updated successfully.");
}

main()
  .catch((error) => {
    console.log(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
