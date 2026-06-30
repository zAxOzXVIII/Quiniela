import { describe, expect, it } from "vitest";
import { buildRankingEntries } from "./scores";
import { matchScoreTypeToPrisma } from "./score-types";

describe("matchScoreTypeToPrisma", () => {
  it("maps match score types", () => {
    expect(matchScoreTypeToPrisma("exact")).toBe("EXACT");
    expect(matchScoreTypeToPrisma("goals")).toBe("GOALS");
    expect(matchScoreTypeToPrisma("result")).toBe("RESULT");
    expect(matchScoreTypeToPrisma("none")).toBeNull();
  });
});

describe("buildRankingEntries", () => {
  it("sorts by points desc and assigns ranks", () => {
    const ranking = buildRankingEntries([
      {
        id: "a",
        name: "Ana",
        scoreEvents: [{ points: 4 }, { points: 2 }],
      },
      {
        id: "b",
        name: "Bruno",
        scoreEvents: [{ points: 7 }],
      },
      {
        id: "c",
        name: "Carlos",
        scoreEvents: [],
      },
    ]);

    expect(ranking).toEqual([
      { userId: "b", name: "Bruno", totalPoints: 7, rank: 1 },
      { userId: "a", name: "Ana", totalPoints: 6, rank: 2 },
      { userId: "c", name: "Carlos", totalPoints: 0, rank: 3 },
    ]);
  });

  it("breaks ties by name", () => {
    const ranking = buildRankingEntries([
      { id: "b", name: "Bruno", scoreEvents: [{ points: 2 }] },
      { id: "a", name: "Ana", scoreEvents: [{ points: 2 }] },
    ]);

    expect(ranking[0]?.name).toBe("Ana");
    expect(ranking[1]?.name).toBe("Bruno");
  });
});
