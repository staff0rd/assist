import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";
import type { CaptureHome } from "./createCaptureHome";

export async function resetBacklog(capture: CaptureHome): Promise<void> {
	const client = new Client({ connectionString: capture.databaseUrl });
	await client.connect();
	try {
		await client.query(
			"TRUNCATE items, backups, usage_peaks, inbox_messages, repo_configs RESTART IDENTITY CASCADE",
		);
		await client.query("DELETE FROM metadata WHERE key = 'inbox.lastScanAt'");
	} finally {
		await client.end();
	}
	clearCachedRepoConfigs(capture);
}

function clearCachedRepoConfigs(capture: CaptureHome): void {
	const path = join(capture.home, ".assist", "repo-config-cache.json");
	if (!existsSync(path)) return;
	const cache = JSON.parse(readFileSync(path, "utf8"));
	writeFileSync(path, JSON.stringify({ ...cache, repos: {} }, null, 2));
}
