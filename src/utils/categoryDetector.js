import { TECH_CATEGORIES } from "../config/categories.js";

// Returns matched category names instead of a boolean — callers log which tech domains
// an article spans without re-running the scan a second time.
// Pure function (no side effects) — safe to call in any context including tests.
export function detectCategory(title) {
    const lower = title.toLowerCase();
    const matched = [];

    for (const [category, keywords] of Object.entries(TECH_CATEGORIES)) {
        if (keywords.some(kw => lower.includes(kw))) {
            matched.push(category);
        }
    }

    return matched;
}