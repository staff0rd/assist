import { runGhOrThrow } from "../../../shared/runGhOrThrow";
import { parseIssueTarget } from "./parseIssueTarget";

type LabelIssueOptions = {
	repo?: string;
	add?: string[];
	remove?: string[];
};

const USAGE =
	"Usage: assist github issue label <number> [-R <owner>/<repo>] [--add <label>...] [--remove <label>...]";

function describeChange(add: string[], remove: string[]): string {
	return [
		add.length ? `added ${add.join(", ")}` : "",
		remove.length ? `removed ${remove.join(", ")}` : "",
	]
		.filter(Boolean)
		.join("; ");
}

export function labelIssue(
	numberArg: string,
	options: LabelIssueOptions,
): void {
	const add = options.add ?? [];
	const remove = options.remove ?? [];
	if (!add.length && !remove.length) {
		console.error(USAGE);
		process.exit(1);
	}
	const { number, slug } = parseIssueTarget(numberArg, options.repo, USAGE);

	try {
		runGhOrThrow(
			[
				"issue",
				"edit",
				String(number),
				"--repo",
				slug,
				...add.flatMap((label) => ["--add-label", label]),
				...remove.flatMap((label) => ["--remove-label", label]),
			],
			`Could not change labels on ${slug}#${number}`,
		);
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(1);
	}
	console.log(`${slug}#${number}: ${describeChange(add, remove)}`);
}
