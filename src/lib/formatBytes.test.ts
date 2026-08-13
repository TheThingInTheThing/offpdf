import { describe, it, expect } from "vitest";
import {
  formatBytes,
  fileSizeTier,
  LARGE_FILE_BYTES,
  VERY_LARGE_FILE_BYTES,
  formatCount,
  formatRelativeTime,
  basename,
  dirname,
  stripExt,
} from "./formatBytes";

describe("formatBytes", () => {
  it("formats zero as plain bytes", () => {
    expect(formatBytes(0)).toBe("0 B");
  });

  it("formats plain bytes with no decimals", () => {
    expect(formatBytes(1)).toBe("1 B");
    expect(formatBytes(1023)).toBe("1023 B");
  });

  it("crosses the 1024 boundary exactly", () => {
    expect(formatBytes(1024)).toBe("1.00 KB");
  });

  it("uses 1024-based unit boundaries (base-1024, not base-1000)", () => {
    expect(formatBytes(1024 * 1024)).toBe("1.00 MB");
    expect(formatBytes(1024 * 1024 * 1024)).toBe("1.00 GB");
  });

  it("formats a large byte count with the documented default decimals", () => {
    expect(formatBytes(2_500_000_000)).toBe("2.33 GB");
  });

  it("respects a custom decimal count", () => {
    expect(formatBytes(1024, 0)).toBe("1 KB");
    expect(formatBytes(2_500_000_000, 4)).toBe("2.3283 GB");
  });

  it("returns an em dash for negative and non-finite values", () => {
    expect(formatBytes(-1)).toBe("—");
    expect(formatBytes(Number.NaN)).toBe("—");
    expect(formatBytes(Number.POSITIVE_INFINITY)).toBe("—");
    expect(formatBytes(Number.NEGATIVE_INFINITY)).toBe("—");
  });
});

describe("fileSizeTier", () => {
  it("returns normal below the 500 MiB threshold", () => {
    expect(fileSizeTier(LARGE_FILE_BYTES - 1)).toBe("normal");
  });

  it("returns large at and above the 500 MiB threshold", () => {
    expect(fileSizeTier(LARGE_FILE_BYTES)).toBe("large");
  });

  it("returns large just below the 2 GiB threshold", () => {
    expect(fileSizeTier(VERY_LARGE_FILE_BYTES - 1)).toBe("large");
  });

  it("returns veryLarge at and above the 2 GiB threshold", () => {
    expect(fileSizeTier(VERY_LARGE_FILE_BYTES)).toBe("veryLarge");
    expect(fileSizeTier(VERY_LARGE_FILE_BYTES + 1)).toBe("veryLarge");
  });
});

describe("formatCount", () => {
  it("inserts thousands separators", () => {
    expect(formatCount(1234)).toBe("1,234");
    expect(formatCount(1_000_000)).toBe("1,000,000");
  });

  it("handles zero and negatives", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(-1234)).toBe("-1,234");
  });
});

describe("formatRelativeTime", () => {
  const now = 1_000_000_000_000;

  it("returns 'just now' for recent timestamps", () => {
    expect(formatRelativeTime(now, now)).toBe("just now");
    expect(formatRelativeTime(now - 44_000, now)).toBe("just now");
  });

  it("returns minutes under an hour", () => {
    expect(formatRelativeTime(now - 45_000, now)).toBe("0 min ago");
    expect(formatRelativeTime(now - 5 * 60_000, now)).toBe("5 min ago");
  });

  it("returns singular/plural hours under a day", () => {
    expect(formatRelativeTime(now - 60 * 60_000, now)).toBe("1 hour ago");
    expect(formatRelativeTime(now - 23 * 60 * 60_000, now)).toBe("23 hours ago");
  });

  it("returns days under 30", () => {
    expect(formatRelativeTime(now - 24 * 60 * 60_000, now)).toBe("1 day ago");
    expect(formatRelativeTime(now - 29 * 24 * 60 * 60_000, now)).toBe("29 days ago");
  });
});

describe("basename", () => {
  it("handles POSIX separators", () => {
    expect(basename("/a/b/c.pdf")).toBe("c.pdf");
    expect(basename("a/b/c.pdf")).toBe("c.pdf");
  });

  it("handles Windows separators", () => {
    expect(basename("a\\b\\c.txt")).toBe("c.txt");
    expect(basename("C:\\dir\\file.pdf")).toBe("file.pdf");
  });

  it("handles a bare filename", () => {
    expect(basename("file.pdf")).toBe("file.pdf");
  });
});

describe("dirname", () => {
  it("handles POSIX separators", () => {
    expect(dirname("/a/b/c.pdf")).toBe("/a/b");
    expect(dirname("a/b/c.pdf")).toBe("a/b");
  });

  it("handles Windows separators", () => {
    expect(dirname("a\\b\\c.txt")).toBe("a\\b");
    expect(dirname("C:\\dir\\file.pdf")).toBe("C:\\dir");
  });

  it("returns empty for a bare filename", () => {
    expect(dirname("file.pdf")).toBe("");
  });
});

describe("stripExt", () => {
  it("strips a normal extension", () => {
    expect(stripExt("plan.pdf")).toBe("plan");
  });

  it("keeps all but the last dot for multiple dots", () => {
    expect(stripExt("archive.tar.gz")).toBe("archive.tar");
  });

  it("leaves dotfiles untouched", () => {
    expect(stripExt(".env")).toBe(".env");
  });

  it("leaves files without an extension untouched", () => {
    expect(stripExt("README")).toBe("README");
  });
});
