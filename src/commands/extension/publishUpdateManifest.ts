import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { gitOutput } from "./gitOutput";
import { latestUpdate } from "./latestUpdate";
import { pushFileToMain } from "./pushFileToMain";
import { supersedesUpdate } from "./supersedesUpdate";

const MANIFEST_PATH = "extension/updates.json";

function listedVersion(): string | undefined {
	return latestUpdate(
		readFileSync("extension/manifest.json", "utf8"),
		gitOutput(["show", `origin/main:${MANIFEST_PATH}`]),
	)?.version;
}

export function publishUpdateManifest(version: string): void {
	pushFileToMain({
		path: MANIFEST_PATH,
		source: join(homedir(), ".assist/extension/updates.json"),
		message: `chore: extension ${version} update manifest [skip ci]`,
		skipReason: () => {
			const listed = listedVersion();
			return supersedesUpdate(version, listed)
				? undefined
				: `main already lists v${listed}; leaving it.`;
		},
	});
}

publishUpdateManifest(
	(JSON.parse(readFileSync("package.json", "utf8")) as { version: string })
		.version,
);
