import { fetchNewPages } from "../services/wikiService.js";
import { detectCategory } from "../utils/categoryDetector.js";
import { toWikipediaUrl } from "../utils/urlHelper.js";

// Module-scoped watermark — tracks the latest processed timestamp to prevent
// re-processing articles already seen in a prior cron tick.
let lastTimestamp = null;

// Exposed for test teardown — allows deterministic reset between test cases
// without reloading the module.
export function resetLastTimestamp() {
    lastTimestamp = null;
}

// Exposed for test assertions — verifies the watermark advanced correctly after a run.
export function getLastTimestamp() {
    return lastTimestamp;
}

// Core automation loop: fetch → deduplicate → classify → report.
export async function checkWikipedia() {
    console.log("⏱ Checking Wikipedia...");

    const changes = await fetchNewPages();
    if (!changes.length) {
        console.log("No data received.");
        return;
    }

    for (const page of changes) {
        // Timestamp comparison is sufficient because the API returns results in
        // reverse-chronological order — anything at or before the last watermark is stale.
        if (lastTimestamp && page.timestamp <= lastTimestamp) {
            continue;
        }

        const url = toWikipediaUrl(page.pageid);

        // Multi-category scan — empty result means zero tech domain overlap; skip immediately
        const matchedCategories = detectCategory(page.title);
        if (!matchedCategories.length) continue;

        console.log("🆕 New Tech Article Detected:");
        console.log(`  Title:      ${page.title}`);
        console.log(`  Categories: ${matchedCategories.join(", ")}`);
        console.log(`  URL:        ${url}`);
        console.log(`  Time:       ${page.timestamp}`);
        console.log("--------------------------");
    }

    // Advance the watermark to the most recent entry (index 0 = newest from API)
    lastTimestamp = changes[0].timestamp;
}