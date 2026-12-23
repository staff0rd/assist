import type { ConfigHelpEntry } from "../../shared/configHelp";

export const cloneConfigHelp: ConfigHelpEntry[] = [
	{
		key: "clone.baseDir",
		setter: "assist config set clone.baseDir ~/git",
		note: "base directory 'backlog clone' clones repos into, and where 'draft --repo', 'bug --repo' and 'prompt --repo' look up a clone by folder name (default: ~/git)",
	},
];
