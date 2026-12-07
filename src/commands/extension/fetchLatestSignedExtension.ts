import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { extensionDir } from "./extensionDir";
import { latestUpdate } from "./latestUpdate";
import { parseSigningRecord } from "./parseSigningRecord";
import { type UnsignedExtension, unsignedExtension } from "./unsignedExtension";

type UpdateUrlManifest = {
	browser_specific_settings: { gecko: { update_url: string } };
};

export type LatestSignedExtension = {
	updateUrl: string;
	latest?: { version: string; update_link: string };
	unsigned?: UnsignedExtension;
};

async function fetchText(url: string): Promise<string | undefined> {
	const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
	return response.ok ? response.text() : undefined;
}

async function fetchSigningRecord(updateUrl: string) {
	const url = new URL("signing.json", updateUrl).href;
	const text = await fetchText(url).catch(() => undefined);
	return text === undefined ? undefined : parseSigningRecord(text);
}

export async function fetchLatestSignedExtension(): Promise<LatestSignedExtension> {
	const manifest = await readFile(
		join(extensionDir(), "manifest.json"),
		"utf8",
	);
	const updateUrl = (JSON.parse(manifest) as UpdateUrlManifest)
		.browser_specific_settings.gecko.update_url;
	const [updates, record] = await Promise.all([
		fetchText(updateUrl),
		fetchSigningRecord(updateUrl),
	]);
	if (updates === undefined) return { updateUrl };
	const latest = latestUpdate(manifest, updates);
	return {
		updateUrl,
		latest,
		unsigned: unsignedExtension(record, latest?.version),
	};
}
