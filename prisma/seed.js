const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const teams = await Promise.all([
    prisma.team.upsert({
      where: { apiFootballId: 1001 },
      update: {},
      create: {
        apiFootballId: 1001,
        name: "México",
        code: "MEX",
      },
    }),
    prisma.team.upsert({
      where: { apiFootballId: 1002 },
      update: {},
      create: {
        apiFootballId: 1002,
        name: "Argentina",
        code: "ARG",
      },
    }),
    prisma.team.upsert({
      where: { apiFootballId: 1003 },
      update: {},
      create: {
        apiFootballId: 1003,
        name: "Brasil",
        code: "BRA",
      },
    }),
    prisma.team.upsert({
      where: { apiFootballId: 1004 },
      update: {},
      create: {
        apiFootballId: 1004,
        name: "España",
        code: "ESP",
      },
    }),
  ]);

  const [mexico, argentina, brasil, espana] = teams;
  const now = Date.now();

  const sampleMatches = [
    {
      apiFootballId: 2001,
      homeTeamId: mexico.id,
      awayTeamId: argentina.id,
      kickoffAt: new Date(now + 3 * 24 * 60 * 60 * 1000),
      phase: "GROUP",
      status: "SCHEDULED",
    },
    {
      apiFootballId: 2002,
      homeTeamId: brasil.id,
      awayTeamId: espana.id,
      kickoffAt: new Date(now + 45 * 60 * 1000),
      phase: "GROUP",
      status: "SCHEDULED",
    },
    {
      apiFootballId: 2003,
      homeTeamId: argentina.id,
      awayTeamId: brasil.id,
      kickoffAt: new Date(now - 2 * 24 * 60 * 60 * 1000),
      phase: "GROUP",
      status: "FINISHED",
      homeGoals: 2,
      awayGoals: 1,
    },
  ];

  for (const match of sampleMatches) {
    await prisma.match.upsert({
      where: { apiFootballId: match.apiFootballId },
      update: match,
      create: match,
    });
  }

  const finishedMatch = await prisma.match.findUnique({
    where: { apiFootballId: 2003 },
  });

  const demoUsers = await Promise.all([
    prisma.user.upsert({
      where: { email: "demo@quiniela.test" },
      update: { name: "Usuario Demo" },
      create: {
        email: "demo@quiniela.test",
        name: "Usuario Demo",
        role: "ADMIN",
      },
    }),
    prisma.user.upsert({
      where: { email: "rival@quiniela.test" },
      update: { name: "Usuario Rival" },
      create: {
        email: "rival@quiniela.test",
        name: "Usuario Rival",
        role: "PARTICIPANT",
      },
    }),
  ]);

  if (finishedMatch) {
    await prisma.prediction.upsert({
      where: {
        userId_matchId: {
          userId: demoUsers[0].id,
          matchId: finishedMatch.id,
        },
      },
      update: { homeGoals: 2, awayGoals: 1 },
      create: {
        userId: demoUsers[0].id,
        matchId: finishedMatch.id,
        homeGoals: 2,
        awayGoals: 1,
      },
    });

    await prisma.prediction.upsert({
      where: {
        userId_matchId: {
          userId: demoUsers[1].id,
          matchId: finishedMatch.id,
        },
      },
      update: { homeGoals: 2, awayGoals: 0 },
      create: {
        userId: demoUsers[1].id,
        matchId: finishedMatch.id,
        homeGoals: 2,
        awayGoals: 0,
      },
    });
  }

  await prisma.appConfig.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  console.log("Seed completado: equipos, partidos y usuarios demo.");
  console.log("Usuarios demo: demo@quiniela.test, rival@quiniela.test");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
