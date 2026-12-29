import type { ShownScreenshot } from "./showFailure";

export function describeScreenshot({
	path,
	missing,
	allowCommand,
}: ShownScreenshot): string {
	if (path) return path;
	const why = `none, because ${missing}`;
	return allowCommand
		? `${why}. To ask the user once to allow them, run \`${allowCommand}\``
		: why;
}
