import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

export function getPrismaClient() {
  if (!globalForPrisma.__gipPrismaClient) {
    globalForPrisma.__gipPrismaClient = new PrismaClient();
  }
  return globalForPrisma.__gipPrismaClient;
}

export async function disconnectPrisma() {
  if (globalForPrisma.__gipPrismaClient) {
    await globalForPrisma.__gipPrismaClient.$disconnect();
    globalForPrisma.__gipPrismaClient = undefined;
  }
}
