import type { Db } from "../../shared/db/Db";
import { appendManualChecks } from "./appendManualChecks";
import { toStoredDependsOn } from "./dependsOn/toStoredDependsOn";
import { insertPhaseAt } from "./insertPhaseAt";

export type NewItemPhase = {
	name: string;
	tasks: string[];
	manualChecks?: string[];
	dependsOn?: number[];
};

export async function insertNewItemPhases(
	orm: Db,
	itemId: number,
	phases: NewItemPhase[],
): Promise<void> {
	for (const [idx, phase] of phases.entries()) {
		await insertPhaseAt(
			orm,
			itemId,
			idx,
			phase.name,
			phase.tasks,
			undefined,
			toStoredDependsOn(phase.dependsOn, idx),
		);
	}
	await appendManualChecks(orm, itemId, phases);
}
