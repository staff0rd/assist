import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { requestTab } from "./requestTab";
import { snapshotPath } from "./snapshotPath";

export async function browserScreenshot(options: {
	url?: string;
	doing: string;
	server: string;
	browser?: string;
}): Promise<void> {
	const result = await requestTab(options, {
		op: "screenshot",
		url: options.url,
		doing: options.doing,
	});
	const path = snapshotPath(result.tabUrl, new Date(), "png");
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, Buffer.from(result.png, "base64"));
	console.log(`screenshot: ${path}`);
}
