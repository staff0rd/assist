import { runGhOrThrow } from "../../../shared/runGhOrThrow";
import { parseIssueTarget } from "./parseIssueTarget";
import { describeLabelChange } from "./describeLabelChange";

type LabelIssueOptions = {
	repo?: string;
	add?: string[];
	remove?: string[];
};

const USAGE =
	"Usage: assist github issue label <number...> [-R <owner>/<repo>] [--add <label>...] [--remove <label>...]";

function labelArgs(add: string[], remove: string[]): string[] {
	return [
		...add.flatMap((label) => ["--add-label", label]),
		...remove.flatMap((label) => ["--remove-label", label]),
	];
}

export function labelIssue(
	numberArgs: string[],
	options: LabelIssueOptions,
): void {
	const add = options.add ?? [];
	const remove = options.remove ?? [];
	if (!add.length && !remove.length) {
		console.error(USAGE);
		process.exit(1);
	}
	const targets = numberArgs.map((arg) =>
		parseIssueTarget(arg, options.repo, USAGE),
	);
	const change = describeLabelChange(add, remove);

	let failed = 0;
	for (const { number, slug } of targets) {
		try {
			runGhOrThrow(
				[
					"issue",
					"edit",
					String(number),
					"--repo",
					slug,
					...labelArgs(add, remove),
				],
				`Could not change labels on ${slug}#${number}`,
			);
			console.log(`${slug}#${number}: ${change}`);
		} catch (error) {
			failed++;
			const reason = error instanceof Error ? error.message : String(error);
			console.error(`${slug}#${number}: failed: ${reason}`);
		}
	}
	if (failed) {
		console.error(`${failed} of ${targets.length} issue(s) failed`);
		process.exit(1);
	}
}
