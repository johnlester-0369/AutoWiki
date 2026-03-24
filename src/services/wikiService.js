import axios from "axios";

const WIKI_API = "https://en.wikipedia.org/w/api.php";

// Fetch newly created Wikipedia pages from the main article namespace only.
// rcnamespace=0 filters at the API level — ns≠0 (Talk, User, Template pages) would consume
// slots from the rclimit=10 quota without ever matching a tech category.
export async function fetchNewPages() {
    try {
        const res = await axios.get(WIKI_API, {
            params: {
                action: "query",
                list: "recentchanges",
                rcprop: "title|ids|timestamp",
                rctype: "new",
                rcnamespace: "0",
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