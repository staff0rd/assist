import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { extensionDir } from "./extensionDir";
import { latestUpdate } from "./latestUpdate";

type UpdateUrlManifest = {
	browser_specific_settings: { gecko: { update_url: string } };
};

type LatestSignedExtension = {
	updateUrl: string;
	latest?: { version: string; update_link: string };
};

async function fetchText(url: string): Promise<string | undefined> {
	const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
	return response.ok ? response.text() : undefined;
}

export async function fetchLatestSignedExtension(): Promise<LatestSignedExtension> {
	const manifest = await readFile(
		join(extensionDir(), "manifest.json"),
		"utf8",
	);
	const updateUrl = (JSON.parse(manifest) as UpdateUrlManifest)
		.browser_specific_settings.gecko.update_url;
	const updates = await fetchText(updateUrl);
	if (updates === undefined) return { updateUrl };
	return { updateUrl, latest: latestUpdate(manifest, updates) };
}
