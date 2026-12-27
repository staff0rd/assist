import { isBrowserCommand } from "./isBrowserCommand";

export function deferredCommandLabel(argv: string[]): string {
	// why: the arguments of `browser type` are whatever is typed, which does not belong in the log
	if (isBrowserCommand({ argv })) return argv.slice(0, 2).join(" ");
	const firstFlag = argv.findIndex((arg) => arg.startsWith("-"));
	return (firstFlag === -1 ? argv : argv.slice(0, firstFlag)).join(" ") || "?";
}
