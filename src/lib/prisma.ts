import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

function ensureDb() {
  if (process.env.VERCEL) {
    const tmpDb = "/tmp/vila_carros.db";
    if (!fs.existsSync(tmpDb)) {
      const seed = path.join(process.cwd(), "prisma", "seed.db");
      if (fs.existsSync(seed)) fs.copyFileSync(seed, tmpDb);
    }
    process.env.DATABASE_URL = `file:${tmpDb}`;
  }
}

ensureDb();

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
