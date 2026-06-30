import { prisma } from "@/lib/prisma";

export async function getAppConfig() {
  return prisma.appConfig.upsert({
    where: { id: "default" },
    create: { id: "default" },
    update: {},
  });
}
