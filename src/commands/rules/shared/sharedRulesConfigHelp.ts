import type { ConfigHelpEntry } from "../../../shared/configHelp";

export const sharedRulesConfigHelp: ConfigHelpEntry[] = [
	{
		key: "sharedRules",
		setter:
			"assist rules shared add '<title>' --text '<text>' --repo <repo...>",
		note: "rules for chosen repos, matched by git origin; each gets its own section in those repos only. Held in user (db) alone; 'assist rules shared list' shows them",
	},
];
