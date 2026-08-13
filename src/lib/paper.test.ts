import { describe, it, expect } from "vitest";
import {
  PT_PER_MM,
  paperPt,
  tileCount,
  gridFor,
  describeSize,
} from "./paper";

describe("paperPt", () => {
  it("converts A4 portrait to points", () => {
    const { w, h } = paperPt("a4", true);
    expect(w).toBeCloseTo(210 * PT_PER_MM, 3);
    expect(h).toBeCloseTo(297 * PT_PER_MM, 3);
  });

  it("swaps width and height for landscape", () => {
    const portrait = paperPt("a4", true);
    const landscape = paperPt("a4", false);
    expect(landscape.w).toBeCloseTo(portrait.h, 3);
    expect(landscape.h).toBeCloseTo(portrait.w, 3);
  });
});

describe("tileCount", () => {
  it("returns one tile when it fits exactly", () => {
    expect(tileCount(100, 100, 0)).toBe(1);
  });

  it("honors the 0.5 pt tolerance", () => {
    expect(tileCount(100.5, 100, 0)).toBe(1);
  });

  it("adds a second tile on the first overflow", () => {
    expect(tileCount(100.6, 100, 0)).toBeGreaterThan(1);
  });

  it("counts multiple sheets", () => {
    expect(tileCount(300, 100, 0)).toBe(3);
    expect(tileCount(250, 100, 0)).toBe(3);
  });

  it("increases sheet count when overlap grows", () => {
    const noOverlap = tileCount(200, 100, 0);
    const withOverlap = tileCount(200, 100, 50);
    expect(noOverlap).toBe(2);
    expect(withOverlap).toBeGreaterThan(noOverlap);
  });
});

describe("gridFor", () => {
  const page = { w: 1000, h: 1500 };

  it("respects explicit portrait orientation", () => {
    const grid = gridFor(page.w, page.h, "a4", "portrait", 20);
    // Portrait A4 is tall: tileW < tileH.
    expect(grid.tileW).toBeLessThan(grid.tileH);
    expect(grid.count).toBe(grid.cols * grid.rows);
  });

  it("respects explicit landscape orientation", () => {
    const grid = gridFor(page.w, page.h, "a4", "landscape", 20);
    expect(grid.tileW).toBeGreaterThan(grid.tileH);
    expect(grid.count).toBe(grid.cols * grid.rows);
  });

  it("count equals cols times rows", () => {
    const grid = gridFor(page.w, page.h, "a4", "auto", 0);
    expect(grid.count).toBe(grid.cols * grid.rows);
  });

  it("auto-orients for a tall page", () => {
    const grid = gridFor(1000, 3000, "a4", "auto", 0);
    expect(grid.rows).toBeGreaterThanOrEqual(grid.cols);
  });

  it("auto-orients for a wide page", () => {
    const grid = gridFor(3000, 1000, "a4", "auto", 0);
    expect(grid.cols).toBeGreaterThanOrEqual(grid.rows);
  });

  it("picks portrait deterministically on ties", () => {
    // A square page yields equal counts for both orientations: portrait is chosen.
    const square = gridFor(1000, 1000, "letter", "auto", 0);
    const portrait = gridFor(1000, 1000, "letter", "portrait", 0);
    const landscape = gridFor(1000, 1000, "letter", "landscape", 0);
    expect(square.count).toBe(portrait.count);
    expect(landscape.count).toBe(portrait.count);
  });
});

describe("describeSize", () => {
  it("recognizes A4 in portrait", () => {
    const { w, h } = paperPt("a4", true);
    expect(describeSize(w, h)).toContain("A4");
  });

  it("recognizes A4 in landscape too", () => {
    const { w, h } = paperPt("a4", false);
    expect(describeSize(w, h)).toContain("A4");
  });

  it("rounds a custom size", () => {
    expect(describeSize(35.28 * PT_PER_MM, 88.55 * PT_PER_MM)).toBe(
      "35 × 89 mm",
    );
  });
});
