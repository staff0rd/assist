import type { ConfigHelpEntry } from "../../shared/configHelp";

export const cloneConfigHelp: ConfigHelpEntry[] = [
	{
		key: "clone.baseDir",
		setter: "assist config set clone.baseDir ~/git",
		note: "base directory 'backlog clone' clones repos into, and where 'draft --repo' and 'bug --repo' look up a clone by folder name (default: ~/git)",
	},
];
