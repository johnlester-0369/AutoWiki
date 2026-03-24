import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock axios before the module under test is imported — Vitest hoists vi.mock() calls
vi.mock("axios");

import axios from "axios";
import { fetchNewPages } from "../src/services/wikiService.js";

describe("fetchNewPages", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns the recentchanges array from a successful API response", async () => {
        const mockPages = [
            { type: "new", ns: 0, title: "Neural Network History", pageid: 123, timestamp: "2026-03-24T04:00:00Z" }
        ];
        axios.get.mockResolvedValue({ data: { query: { recentchanges: mockPages } } });

        const result = await fetchNewPages();
        expect(result).toEqual(mockPages);
    });

    it("passes rcnamespace=0 to filter main articles at the API layer", async () => {
        axios.get.mockResolvedValue({ data: { query: { recentchanges: [] } } });

        await fetchNewPages();

        const calledParams = axios.get.mock.calls[0][1].params;
        expect(calledParams.rcnamespace).toBe("0");
    });

    it("returns empty array and logs error message when the API request fails", async () => {
        const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
        axios.get.mockRejectedValue(new Error("Network timeout"));

        const result = await fetchNewPages();
        expect(result).toEqual([]);
        expect(consoleSpy).toHaveBeenCalledWith("❌ API Error:", "Network timeout");
    });
});