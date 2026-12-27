import type { Command } from "commander";
import { internalCommand } from "../../../shared/internalCommand";

const approval =
	"Opens the full text and resulting repos for approval first, and writes nothing if rejected";
const repoForms =
	"as a full origin, org/repo or bare name of a known repo, or . for this one";

export function registerSharedRuleWrites(shared: Command): void {
	const add = shared
		.command("add <title>")
		.description(`Add a shared rule. ${approval}`)
		.requiredOption("--text <text>", "The rule's markdown, or - for stdin")
		.requiredOption(
			"--repo <repo...>",
			`Repos the rule applies to, ${repoForms}`,
		)
		.action(async (title, options) => {
			const { addSharedRule } = await import("./addSharedRule");
			const { reportSharedRuleErrors } =
				await import("./reportSharedRuleErrors");
			await reportSharedRuleErrors(() => addSharedRule(title, options));
		});

	const edit = shared
		.command("edit <title>")
		.description(
			`Change a shared rule's title, text or repos as one change. ${approval}`,
		)
		.option("--title <title>", "New title")
		.option("--text <text>", "Replacement markdown, or - for stdin")
		.option("--add-repo <repo...>", `Repos to add, ${repoForms}`)
		.option("--remove-repo <repo...>", "Repos to remove, in the same forms")
		.action(async (title, options) => {
			const { editSharedRule } = await import("./editSharedRule");
			const { reportSharedRuleErrors } =
				await import("./reportSharedRuleErrors");
			await reportSharedRuleErrors(() => editSharedRule(title, options));
		});

	const remove = shared
		.command("delete <title>")
		.description(`Delete a shared rule from every repo. ${approval}`)
		.action(async (title) => {
			const { deleteSharedRule } = await import("./deleteSharedRule");
			const { reportSharedRuleErrors } =
				await import("./reportSharedRuleErrors");
			await reportSharedRuleErrors(() => deleteSharedRule(title));
		});

	for (const command of [add, edit, remove])
		internalCommand(command, "/add-rule");
}
