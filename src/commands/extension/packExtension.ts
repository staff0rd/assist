import { mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import packageJson from "../../../package.json";
import { detectPlatform } from "../../lib/detectPlatform";
import { extensionDir } from "./extensionDir";
import { localXpiPath } from "./localXpiPath";
import { stageExtension } from "./stageExtension";
import { zipDirectory } from "./zipDirectory";

type PackOptions = {
	source?: string;
	xpiPath?: string;
	version?: string;
	staging?: string;
};

export async function packExtension(
	options: PackOptions = {},
): Promise<string | undefined> {
	if (detectPlatform() === "wsl") return undefined;
	const xpiPath = options.xpiPath ?? localXpiPath();
	const staging =
		options.staging ?? join(tmpdir(), `assist-extension-pack-${process.pid}`);
	try {
		await stageExtension(
			options.source ?? extensionDir(),
			staging,
			options.version ?? packageJson.version,
		);
		await mkdir(dirname(xpiPath), { recursive: true });
		await writeFile(xpiPath, await zipDirectory(staging));
	} finally {
		await rm(staging, { recursive: true, force: true });
	}
	return xpiPath;
}
