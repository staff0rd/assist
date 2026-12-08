import chalk from "chalk";

export function refuseConfirmedInSession(
	sessionId: string | undefined,
	confirmed: boolean | undefined,
): boolean {
	if (!sessionId || !confirmed) return false;
	console.error(
		chalk.red(
			"Error: --confirmed cannot be used in a web session. The preview pane is the gate — run 'assist backlog propose --json <file|->' without --confirmed and the item is created on approval.",
		),
	);
	process.exitCode = 1;
	return true;
}
