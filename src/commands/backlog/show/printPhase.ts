import chalk from "chalk";
import type { PhaseSession, PlanPhase } from "../types";
import { printManualChecks } from "./printManualChecks";
import { printPhaseTasks } from "./printPhaseTasks";

export function phaseHeader(
	index: number,
	name: string,
	isCurrent: boolean,
): string {
	const phaseNumber = index + 1;
	const marker = isCurrent ? chalk.green("▶ ") : "  ";
	const label = isCurrent
		? chalk.green.bold(`Phase ${phaseNumber}: ${name}`)
		: `${chalk.bold(`Phase ${phaseNumber}:`)} ${name}`;
	return `${marker}${label}`;
}

export function printPhaseSessions(sessions: PhaseSession[]): void {
	if (sessions.length === 0) return;
	console.log(`      ${chalk.dim("Sessions:")}`);
	for (const s of sessions) {
		console.log(
			`        ${chalk.dim(`- ${s.hostname} / ${s.osUser} / ${s.claudeSessionId}`)}`,
		);
	}
}

export function printPhase(
	phase: PlanPhase,
	index: number,
	isCurrent: boolean,
	sessions: PhaseSession[],
	checks?: string[],
): void {
	console.log(phaseHeader(index, phase.name, isCurrent));
	printPhaseTasks(phase, index + 1);
	printManualChecks(checks);
	printPhaseSessions(sessions);
}
