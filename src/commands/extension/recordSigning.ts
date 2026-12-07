import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import semver from "semver";
import { mainFile, pushFileToMain } from "./pushFileToMain";
import { parseSigningRecord, type SigningState } from "./parseSigningRecord";

const RECORD_PATH = "extension/signing.json";

function supersededBy(version: string): string | undefined {
	const recorded = parseSigningRecord(mainFile(RECORD_PATH) ?? "");
	if (recorded && semver.gt(recorded.version, version))
		return `main records signing of v${recorded.version}; leaving it.`;
	return undefined;
}

export function recordSigning(version: string, state: SigningState): void {
	const source = join(mkdtempSync(join(tmpdir(), "signing-")), "signing.json");
	writeFileSync(source, `${JSON.stringify({ version, state }, null, "\t")}\n`);
	pushFileToMain({
		path: RECORD_PATH,
		source,
		message: `chore: extension ${version} signing ${state} [skip ci]`,
		skipReason: () => supersededBy(version),
	});
}

const state = process.argv[2] as SigningState;
if (!["pending", "failed", "signed"].includes(state))
	throw new Error(`Usage: recordSigning <pending|failed|signed>`);
recordSigning(
	(JSON.parse(readFileSync("package.json", "utf8")) as { version: string })
		.version,
	state,
);
