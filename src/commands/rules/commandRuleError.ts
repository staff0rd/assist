import type { UserRuleOptions } from "./userRuleOptionsError";

export function commandRuleError(
	text: string,
	options: UserRuleOptions,
): string | undefined {
	if (!options.command?.trim() || !options.after?.trim())
		return "--command <file> and --after <text> go together: the command or skill file, and text from the one line the rule follows";
	const combined = [
		options.scope !== undefined && "--scope",
		options.user && "--user",
		options.node && "--node",
		options.repo !== undefined && "--repo",
	].filter(Boolean);
	if (combined.length > 0)
		return `--command writes to a command or skill file and cannot be combined with ${combined.join(", ")}`;
	if (options.title !== undefined)
		return "A rule in a command or skill file has no title; drop --title";
	if (text.trim() === "") return "Rule text is required";
	if (/[\r\n]/.test(text.trim()))
		return "A rule in a command or skill file must be a single line";
	return undefined;
}
