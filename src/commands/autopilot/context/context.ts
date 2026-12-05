import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getProjectRoot, loadConfig } from "../../../shared/loadConfig";
import { newestJournalEntries } from "./newestJournalEntries";

const JOURNAL_ENTRIES = 3;

function readRepoFile(root: string, path: string): string | undefined {
	const full = resolve(root, path);
	return existsSync(full) ? readFileSync(full, "utf8") : undefined;
}

export function context(): void {
	const { autopilot } = loadConfig();
	const files = autopilot?.context ?? [];
	if (files.length === 0) {
		console.log(
			"autopilot.context is not set; set it with: assist config set autopilot.context <file>,<file> --repo",
		);
		return;
	}
	const root = getProjectRoot();
	for (const path of files) {
		const text = readRepoFile(root, path);
		console.log(`# ${path}\n`);
		console.log(
			text === undefined
				? `(missing: ${path} does not exist)\n`
				: `${text.trimEnd()}\n`,
		);
	}
	const journal = autopilot?.journal;
	if (!journal) return;
	const text = readRepoFile(root, journal);
	console.log(`# ${journal} (newest ${JOURNAL_ENTRIES} entries)\n`);
	if (text === undefined) console.log(`(missing: ${journal} does not exist)`);
	else
		console.log(newestJournalEntries(text, JOURNAL_ENTRIES) || "(no entries)");
}
