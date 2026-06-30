import { describe, expect, it } from "vitest";
import {
  mapSoccersApiPhase,
  mapSoccersApiStatus,
  parseSoccersApiKickoff,
  parseSoccersApiScore,
} from "./mappers";

describe("mapSoccersApiStatus", () => {
  it("maps live and finished statuses", () => {
    expect(mapSoccersApiStatus(0)).toBe("SCHEDULED");
    expect(mapSoccersApiStatus(1)).toBe("LIVE");
    expect(mapSoccersApiStatus(11)).toBe("LIVE");
    expect(mapSoccersApiStatus(3)).toBe("FINISHED");
    expect(mapSoccersApiStatus(4)).toBe("POSTPONED");
  });
});

describe("mapSoccersApiPhase", () => {
  it("maps knockout phases from stage names", () => {
    expect(mapSoccersApiPhase("Quarter-finals")).toBe("QUARTER");
    expect(mapSoccersApiPhase("Semi-finals")).toBe("SEMI");
    expect(mapSoccersApiPhase("Final")).toBe("FINAL");
    expect(mapSoccersApiPhase("Regular Season - A-League")).toBe("GROUP");
  });
});

describe("parseSoccersApiScore", () => {
  it("parses numeric strings", () => {
    expect(parseSoccersApiScore("2")).toBe(2);
    expect(parseSoccersApiScore(null)).toBeNull();
  });
});

describe("parseSoccersApiKickoff", () => {
  it("parses UTC datetime", () => {
    const date = parseSoccersApiKickoff("2025-10-17 08:00:00");
    expect(date.toISOString()).toBe("2025-10-17T08:00:00.000Z");
  });
});
