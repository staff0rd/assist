import chalk from "chalk";
import { loadConfig } from "../../../shared/loadConfig";
import { formatLogins } from "./formatLogins";
import { matchContainers } from "./matchContainers";
import { readContainers } from "./readContainers";

export async function browserLogins(options: {
	server: string;
}): Promise<void> {
	try {
		const containers = await readContainers(options);
		const matches = await matchContainers(loadConfig().browser, containers);
		console.log(formatLogins(matches, containers));
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exit(1);
	}
}
