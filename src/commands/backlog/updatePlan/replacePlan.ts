import { eq } from "drizzle-orm";
import type { Db } from "../../../shared/db/Db";
import { items, planPhases, planTasks } from "../../../shared/db/schema";
import { toStoredDependsOn } from "../dependsOn/toStoredDependsOn";
import { setManualChecks } from "../setManualChecks";
import { clampCurrentPhase } from "./clampCurrentPhase";
import { loadRunStatesByName } from "./loadRunStatesByName";
import type { PlanUpdatePhase } from "./planUpdateSchema";

export async function replacePlan(
	orm: Db,
	itemId: number,
	phases: PlanUpdatePhase[],
	currentPhase: number | undefined,
	manualChecks: string[],
): Promise<void> {
	await orm.transaction(async (tx) => {
		// why: keep in-flight and finished run state across a mid-run plan rewrite, matched by phase name.
		const runStates = await loadRunStatesByName(tx, itemId);
		await tx.delete(planTasks).where(eq(planTasks.itemId, itemId));
		await tx.delete(planPhases).where(eq(planPhases.itemId, itemId));

		if (phases.length > 0) {
			await tx.insert(planPhases).values(
				phases.map((phase, idx) => ({
					itemId,
					idx,
					name: phase.name,
					dependsOn: toStoredDependsOn(phase.dependsOn, idx),
					...runStates.get(phase.name),
				})),
			);
		}

		const tasks = phases.flatMap((phase, phaseIdx) =>
			phase.tasks.map((task, idx) => ({ itemId, phaseIdx, idx, task })),
		);
		if (tasks.length > 0) await tx.insert(planTasks).values(tasks);
		await setManualChecks(tx, itemId, manualChecks);

		if (currentPhase === undefined) return;
		const clamped = clampCurrentPhase(currentPhase, phases.length);
		if (clamped === currentPhase) return;
		await tx
			.update(items)
			.set({ currentPhase: clamped })
			.where(eq(items.id, itemId));
	});
}
