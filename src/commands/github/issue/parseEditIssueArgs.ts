export type EditIssueOptions = {
	repo?: string;
	fresh?: boolean;
	fetch?: boolean;
	body?: string;
	title?: string;
	parent?: string;
	type?: string;
	blockedBy?: string[];
	removeBlockedBy?: string[];
	screenshot?: string[];
};

const USAGE =
	"Usage: assist github issue edit <number> [-R <owner>/<repo>] [--body <body>] [--title <title>] [--fetch] [--parent <issue>] [--type <name>] [--blocked-by <issue>] [--remove-blocked-by <issue>] [--screenshot '[Group/]Caption=path']";

export function parseEditIssueArgs(
	numberArg: string,
	options: EditIssueOptions,
): number {
	const number = Number.parseInt(numberArg, 10);
	const badTitle =
		(options.title !== undefined && !options.title.trim()) ||
		(options.type !== undefined && !options.type.trim());
	const badFetch =
		options.fetch &&
		(options.title !== undefined ||
			options.parent ||
			options.type ||
			options.blockedBy?.length ||
			options.removeBlockedBy?.length);
	if (!Number.isInteger(number) || number <= 0 || badTitle || badFetch) {
		console.error(USAGE);
		process.exit(1);
	}
	return number;
}
