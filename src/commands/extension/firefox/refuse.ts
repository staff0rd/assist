import chalk from "chalk";

export function refuse(message: string | undefined): void {
	console.error(chalk.red(message));
	process.exitCode = 1;
}
