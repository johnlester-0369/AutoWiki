import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        // Explicitly scope test discovery to tests/ — prevents Vitest from scanning
        // src/ for stray .test.js files if any are accidentally created there.
        include: ["tests/**/*.test.js"],
        environment: "node"
    }
});