import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import chalk from "chalk";
import { commandRuleError } from "./commandRuleError";
import { failRule } from "./failRule";
import { placeCommandRule } from "./placeCommandRule";
import { resolveCommandFile } from "./resolveCommandFile";
import { reviewProposedRule } from "./reviewProposedRule";
import type { UserRuleOptions } from "./userRuleOptionsError";

export async function addCommandRule(
	text: string,
	options: UserRuleOptions,
	cwd: string,
): Promise<void> {
	const { command = "", after = "" } = options;
	const invalid = commandRuleError(text, options);
	if (invalid) return failRule(invalid);
	const resolved = resolveCommandFile(command, cwd);
	if (!resolved.ok) return failRule(resolved.error);
	const { file } = resolved;
	const name = path.relative(cwd, file);
	const place = () => {
		try {
			return placeCommandRule(readFileSync(file, "utf8"), after, text.trim());
		} catch (error) {
			return { ok: false as const, error: String(error) };
		}
	};

	const proposed = place();
	if (!proposed.ok)
		return failRule(`Cannot place the rule in ${name}: ${proposed.error}`);
	const { line, written, asListItem } = proposed.placement;

	await reviewProposedRule(
		{ text: written },
		`\`${name}\`, as a new ${asListItem ? "list item" : "paragraph"} after this line:\n\n> ${line}`,
	);

	const current = place();
	if (
		!current.ok ||
		current.placement.line !== line ||
		current.placement.written !== written
	)
		return failRule(
			`Nothing was written: ${name} changed while the preview was open and the approved place is gone${current.ok ? "" : ` (${current.error})`}. Re-run with an --after that matches the file now`,
		);
	writeFileSync(file, current.placement.content);
	console.log(`Added the rule to ${chalk.cyan(name)}, after: ${line}`);
}
