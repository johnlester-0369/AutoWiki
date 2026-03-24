import { describe, it, expect } from "vitest";
import { toWikipediaUrl } from "../src/utils/urlHelper.js";

describe("toWikipediaUrl", () => {
    it("builds a curid URL from a numeric pageid", () => {
        expect(toWikipediaUrl(12345)).toBe("https://en.wikipedia.org/?curid=12345");
    });

    it("handles large pageids from the Wikipedia response sample", () => {
        // pageid from the sample response — confirms no integer truncation
        expect(toWikipediaUrl(82767441)).toBe("https://en.wikipedia.org/?curid=82767441");
    });

    it("produces a different URL for each unique pageid", () => {
        expect(toWikipediaUrl(1)).not.toBe(toWikipediaUrl(2));
    });
});