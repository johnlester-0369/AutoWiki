import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock dependencies before importing the module under test
vi.mock("../src/services/wikiService.js");
vi.mock("../src/utils/categoryDetector.js");

import { fetchNewPages } from "../src/services/wikiService.js";
import { detectCategory } from "../src/utils/categoryDetector.js";
import { checkWikipedia, getLastTimestamp, resetLastTimestamp } from "../src/core/automator.js";

describe("checkWikipedia", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Reset module-scoped watermark so each test starts from a clean state
        resetLastTimestamp();
    });

    it("logs 'No data received' when fetchNewPages returns an empty array", async () => {
        fetchNewPages.mockResolvedValue([]);
        const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

        await checkWikipedia();

        expect(consoleSpy).toHaveBeenCalledWith("No data received.");
    });

    it("skips articles whose title matches zero tech categories", async () => {
        fetchNewPages.mockResolvedValue([
            { title: "History of Rome", pageid: 1, timestamp: "2026-03-24T04:00:00Z" }
        ]);
        detectCategory.mockReturnValue([]);
        const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

        await checkWikipedia();

        expect(consoleSpy).not.toHaveBeenCalledWith("🆕 New Tech Article Detected:");
    });

    it("logs tech article details when category matches are found", async () => {
        fetchNewPages.mockResolvedValue([
            { title: "Neural Network tutorial", pageid: 999, timestamp: "2026-03-24T05:00:00Z" }
        ]);
        detectCategory.mockReturnValue(["AI & Machine Learning"]);
        const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

        await checkWikipedia();

        expect(consoleSpy).toHaveBeenCalledWith("🆕 New Tech Article Detected:");
        expect(consoleSpy).toHaveBeenCalledWith("  Categories: AI & Machine Learning");
    });

    it("advances lastTimestamp to the first (newest) item in the response", async () => {
        const ts = "2026-03-24T06:00:00Z";
        fetchNewPages.mockResolvedValue([
            { title: "Some Article", pageid: 1, timestamp: ts }
        ]);
        detectCategory.mockReturnValue([]);
        vi.spyOn(console, "log").mockImplementation(() => {});

        await checkWikipedia();

        expect(getLastTimestamp()).toBe(ts);
    });

    it("skips pages with timestamps at or before the watermark (deduplication)", async () => {
        const page = { title: "Deep Learning", pageid: 1, timestamp: "2026-03-24T04:00:00Z" };
        fetchNewPages.mockResolvedValue([page]);
        detectCategory.mockReturnValue(["AI & Machine Learning"]);

        // First run sets the watermark
        await checkWikipedia();
        vi.clearAllMocks();

        // Second run — same page, same timestamp — should be skipped
        fetchNewPages.mockResolvedValue([page]);
        detectCategory.mockReturnValue(["AI & Machine Learning"]);
        const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

        await checkWikipedia();

        expect(consoleSpy).not.toHaveBeenCalledWith("🆕 New Tech Article Detected:");
    });
});