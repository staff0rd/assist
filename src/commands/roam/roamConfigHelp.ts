import type { ConfigHelpEntry } from "../../shared/configHelp";

export const roamConfigHelp: ConfigHelpEntry[] = [
	{
		key: "roam.token",
		setter: "assist config set roam.token <pat>",
		note: "Roam personal access token (User Settings → Developer); enables the office emoji status",
	},
];
