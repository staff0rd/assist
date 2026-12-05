import type { Db } from "../../../shared/db/Db";
import { appendManualChecks } from "../appendManualChecks";
import { insertPhaseAt } from "../insertPhaseAt";

type AddedPhase = {
	name: string;
	tasks: string[];
	manualChecks?: string[];
	dependsOn: number[] | null;
};

export async function storeAddedPhase(
	orm: Db,
	itemId: number,
	phaseIdx: number,
	phase: AddedPhase,
	currentPhase: number | undefined,
): Promise<void> {
	await insertPhaseAt(
		orm,
		itemId,
		phaseIdx,
		phase.name,
		phase.tasks,
		currentPhase,
		phase.dependsOn,
	);
	await appendManualChecks(orm, itemId, [phase]);
}
