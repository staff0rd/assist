import chalk from "chalk";

export function warnOfPopups(warning: string | undefined): void {
	if (warning) console.error(chalk.yellow(warning));
}
