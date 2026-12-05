import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getProjectRoot, loadConfig } from "../../../shared/loadConfig";
import {
	type ContextSize,
	DEFAULT_CONTEXT_BUDGET,
	estimateTokens,
	formatBudget,
} from "./formatBudget";
import { newestJournalEntries } from "./newestJournalEntries";

const JOURNAL_ENTRIES = 3;

function readRepoFile(root: string, path: string): string | undefined {
	const full = resolve(root, path);
	return existsSync(full) ? readFileSync(full, "utf8") : undefined;
}

function printSection(heading: string, body: string): number {
	console.log(`# ${heading}\n`);
	console.log(`${body}\n`);
	return estimateTokens(body);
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
	const sizes: ContextSize[] = files.map((path) => {
		const text = readRepoFile(root, path);
		const body =
			text === undefined ? `(missing: ${path} does not exist)` : text.trimEnd();
		return { path, tokens: printSection(path, body) };
	});
	const journal = autopilot?.journal;
	if (journal) {
		const text = readRepoFile(root, journal);
		const body =
			text === undefined
				? `(missing: ${journal} does not exist)`
				: newestJournalEntries(text, JOURNAL_ENTRIES) || "(no entries)";
		const heading = `${journal} (newest ${JOURNAL_ENTRIES} entries)`;
		sizes.push({ path: heading, tokens: printSection(heading, body) });
	}
	console.log(
		formatBudget(sizes, autopilot?.contextBudget ?? DEFAULT_CONTEXT_BUDGET),
	);
}
