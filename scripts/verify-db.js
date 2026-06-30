const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const [users, teams, matches, config] = await Promise.all([
    prisma.user.count(),
    prisma.team.count(),
    prisma.match.count(),
    prisma.appConfig.findUnique({ where: { id: "default" } }),
  ]);

  console.log({ users, teams, matches, config });
}

main()
  .finally(() => prisma.$disconnect());
