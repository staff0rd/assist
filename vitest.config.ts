import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		maxWorkers: "50%",
		testTimeout: process.platform === "win32" ? 30_000 : 5_000,
		setupFiles: ["./vitest.setup.ts"],
	},
});
