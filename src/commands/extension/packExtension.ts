import { createHash } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import packageJson from "../../../package.json";
import { detectPlatform } from "../../lib/detectPlatform";
import { extensionDir } from "./extensionDir";
import { localXpiPath } from "./localXpiPath";
import { nextBuildNumber } from "./nextBuildNumber";
import { readPackState } from "./readPackState";
import { stageExtension } from "./stageExtension";
import { zipDirectory } from "./zipDirectory";

type PackOptions = {
	source?: string;
	xpiPath?: string;
	version?: string;
	staging?: string;
};

/**
 * Firefox skips a force-install whose version matches the installed one, so
 * each changed build gets a fourth version part to replace the installed copy.
 */
export async function packExtension(
	options: PackOptions = {},
): Promise<string | undefined> {
	if (detectPlatform() === "wsl") return undefined;
	const xpiPath = options.xpiPath ?? localXpiPath();
	const statePath = `${xpiPath}.build.json`;
	const source = options.source ?? extensionDir();
	const version = options.version ?? packageJson.version;
	const staging =
		options.staging ?? join(tmpdir(), `assist-extension-pack-${process.pid}`);
	try {
		await stageExtension(source, staging, version);
		const hash = createHash("sha256")
			.update(await zipDirectory(staging))
			.digest("hex");
		const build = nextBuildNumber(
			await readPackState(statePath),
			version,
			hash,
		);
		await stageExtension(source, staging, `${version}.${build}`);
		await mkdir(dirname(xpiPath), { recursive: true });
		await writeFile(xpiPath, await zipDirectory(staging));
		await writeFile(statePath, JSON.stringify({ version, hash, build }));
	} finally {
		await rm(staging, { recursive: true, force: true });
	}
	return xpiPath;
}
