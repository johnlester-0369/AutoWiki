import axios from "axios";
import cron from "node-cron";

// Wikipedia API endpoint
const WIKI_API = "https://en.wikipedia.org/w/api.php";

// Store last processed timestamp
let lastTimestamp = null;
// Tech detection categories — each group covers related concepts so a single article title
// can match multiple dimensions (e.g., "AI programming tutorial" hits both AI and Programming)
const TECH_CATEGORIES = {
    "AI & Machine Learning": [
        "artificial intelligence", "machine learning", "deep learning", "neural network",
        "large language model", "llm", "generative ai", "chatbot", "computer vision",
        "natural language processing", "nlp", "reinforcement learning", "transformer"
    ],
    "Programming & Software": [
        "programming", "software", "algorithm", "compiler", "interpreter", "framework",
        "library", "api", "sdk", "open source", "developer", "coding", "debugger",
        "version control", "git", "devops", "continuous integration"
    ],
    "Hardware & Systems": [
        "processor", "gpu", "cpu", "semiconductor", "microchip", "quantum computing",
        "embedded system", "fpga", "robotics", "autonomous"
    ],
    "Web & Cloud": [
        "cloud computing", "kubernetes", "docker", "serverless", "microservices",
        "web3", "blockchain", "cryptocurrency", "decentralized", "database", "cybersecurity"
    ],
    "Data Science": [
        "data science", "big data", "data engineering", "analytics", "visualization",
        "statistical model", "pandas", "tensorflow", "pytorch"
    ]
};

// Convert pageid → URL (best method)
function toWikipediaUrl(pageid) {
    return `https://en.wikipedia.org/?curid=${pageid}`;
}

// Returns matched category names instead of a boolean — callers log which tech domains
// an article spans without re-running the scan a second time
function detectCategory(title) {
    const lower = title.toLowerCase();
    const matched = [];

    for (const [category, keywords] of Object.entries(TECH_CATEGORIES)) {
        if (keywords.some(kw => lower.includes(kw))) {
            matched.push(category);
        }
    }

    return matched;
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
        // Multi-category scan — an empty result means zero tech domain overlap; skip immediately
        const matchedCategories = detectCategory(page.title);
        if (!matchedCategories.length) continue;

        // ===== ACTION =====
        console.log("🆕 New Tech Article Detected:");
        console.log(`  Title:      ${page.title}`);
        console.log(`  Categories: ${matchedCategories.join(", ")}`);
        console.log(`  URL:        ${url}`);
        console.log(`  Time:       ${page.timestamp}`);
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