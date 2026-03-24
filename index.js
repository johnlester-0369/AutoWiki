import axios from "axios";
import cron from "node-cron";

// Wikipedia API endpoint
const WIKI_API = "https://en.wikipedia.org/w/api.php";

// Store last processed timestamp
let lastTimestamp = null;

// Convert pageid → URL (best method)
function toWikipediaUrl(pageid) {
    return `https://en.wikipedia.org/?curid=${pageid}`;
}

// Fetch new Wikipedia pages
async function fetchNewPages() {
    try {
        const res = await axios.get(WIKI_API, {
            params: {
                action: "query",
                list: "recentchanges",
                rcprop: "title|ids|timestamp",
                rctype: "new",
                rclimit: 10,
                format: "json"
            },
            headers: {
                "User-Agent": "AutoWikiBot/1.0",
                "Accept": "application/json"
            }
        });

        return res.data.query.recentchanges;
    } catch (err) {
        console.error("❌ API Error:", err.message);
        return [];
    }
}

// main automation logic
async function checkWikipedia() {
    console.log("⏱ Checking Wikipedia...");

    const changes = await fetchNewPages();
    if (!changes.length) {
        console.log("No data received.");
        return;
    }

    for (const page of changes) {
        // Skip already processed entries
        if (lastTimestamp && page.timestamp <= lastTimestamp) {
            continue;
        }

        const url = toWikipediaUrl(page.pageid);

        // ===== RULES =====
        // Example: filter by keyword
        const keyword = "program"; // change this if you want
        const matches = page.title.toLowerCase().includes(keyword);

        if (!matches) continue;

        // ===== ACTION =====
        console.log("🆕 New Matching Article:");
        console.log(`Title: ${page.title}`);
        console.log(`URL: ${url}`);
        console.log(`Time: ${page.timestamp}`);
        console.log("--------------------------");
    }

    // Update last timestamp (latest item)
    lastTimestamp = changes[0].timestamp;
}

// Run every 5 minutes
cron.schedule("*/5 * * * *", () => {
    checkWikipedia();
});

// Run immediately on start
checkWikipedia();