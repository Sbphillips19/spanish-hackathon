import { Prisma, PrismaClient } from "@prisma/client";

type GlobalWithPrisma = typeof globalThis & {
  __spanishPrisma?: PrismaClient;
};

const globalWithPrisma = globalThis as GlobalWithPrisma;

export const prisma =
  globalWithPrisma.__spanishPrisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalWithPrisma.__spanishPrisma = prisma;
}

export type PrismaTx = Prisma.TransactionClient;
