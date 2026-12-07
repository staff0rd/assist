import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { stampManifestVersion } from "./stampManifestVersion";
import { unshippedFiles } from "./unshippedFiles";

export async function stageExtension(
	source: string,
	staging: string,
	version: string,
): Promise<void> {
	await rm(staging, { recursive: true, force: true });
	await mkdir(staging, { recursive: true });
	await cp(source, staging, {
		recursive: true,
		filter: (path) => !unshippedFiles.includes(basename(path)),
	});
	const manifest = join(staging, "manifest.json");
	const stamped = stampManifestVersion(
		await readFile(manifest, "utf8"),
		version,
	);
	await writeFile(manifest, stamped);
}
