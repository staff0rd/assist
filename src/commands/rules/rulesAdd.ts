import { getGlobalConfigPath } from "../../shared/loadConfigFrom";
import { addCommandRule } from "./addCommandRule";
import { addRule } from "./addRule";
import { addUserRule } from "./addUserRule";
import { adviceRuleError } from "./adviceRuleError";
import { describeRuleTarget } from "./describeRuleTarget";
import { failRule } from "./failRule";
import { governedCommandFile } from "./governedCommandFile";
import { reviewProposedRule } from "./reviewProposedRule";
import type { UserRuleOptions } from "./userRuleOptionsError";

export async function rulesAdd(
	text: string,
	options: UserRuleOptions,
	globalConfigPath: string = getGlobalConfigPath(),
	cwd: string = process.cwd(),
): Promise<void> {
	if (options.command !== undefined || options.after !== undefined)
		return addCommandRule(text, options, cwd);
	const toAdvice = options.user || options.node || options.repo !== undefined;
	const error = toAdvice
		? adviceRuleError(text, options)
		: text.trim() === ""
			? "Rule text is required"
			: undefined;
	if (error) return failRule(error);
	const commandFile = governedCommandFile(text, cwd);
	if (commandFile)
		return failRule(
			`This rule governs the command in ${commandFile}; re-run with --command ${commandFile} --after '<text from the line it follows>' instead of a CLAUDE.md or advice.rules target`,
		);

	await reviewProposedRule(
		{ title: options.title?.trim() || undefined, text: text.trim() },
		await describeRuleTarget(options, globalConfigPath, cwd),
	);
	if (toAdvice) return addUserRule(text, options, globalConfigPath, cwd);
	addRule(text, options);
}
