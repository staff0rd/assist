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

function printSection(heading: string, body: string | undefined): number {
	console.log(`# ${heading}\n`);
	console.log(`${body ?? `(missing: ${heading} does not exist)`}\n`);
	return body === undefined ? 0 : estimateTokens(body);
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
		return { path, tokens: printSection(path, text?.trimEnd()) };
	});
	const journal = autopilot?.journal;
	if (journal) {
		const text = readRepoFile(root, journal);
		if (text === undefined) {
			sizes.push({ path: journal, tokens: printSection(journal, undefined) });
		} else {
			const heading = `${journal} (newest ${JOURNAL_ENTRIES} entries)`;
			const body =
				newestJournalEntries(text, JOURNAL_ENTRIES) || "(no entries)";
			sizes.push({ path: heading, tokens: printSection(heading, body) });
		}
	}
	console.log(
		formatBudget(sizes, autopilot?.contextBudget ?? DEFAULT_CONTEXT_BUDGET),
	);
}
