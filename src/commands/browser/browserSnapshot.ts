import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { requestTab } from "./requestTab";
import { snapshotPath } from "./snapshotPath";

export async function browserSnapshot(options: {
	url?: string;
	doing: string;
	server: string;
	browser?: string;
}): Promise<void> {
	const result = await requestTab(options, {
		op: "snapshot",
		url: options.url,
		doing: options.doing,
	});
	const path = snapshotPath(result.tabUrl, new Date());
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, result.html);
	console.log(`snapshot: ${path}`);
}
