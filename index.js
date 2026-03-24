import cron from "node-cron";
import { checkWikipedia } from "./src/core/automator.js";

// Poll every 5 minutes — matches Wikipedia's recentchanges update frequency
// without hammering the API. All logic lives in automator; entry point only schedules.
cron.schedule("*/5 * * * *", () => {
    checkWikipedia();
});

// Run immediately on start so the first 5-minute window isn't wasted waiting
checkWikipedia();