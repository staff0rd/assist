import chalk from "chalk";
import { getDb } from "../../../shared/db/getDb";
import { appendComment } from "../appendComment";
import { createItemWithDefaults } from "../createItemWithDefaults";
import { formatItemId } from "../formatItemId";
import type { Predecessor } from "./findPredecessor";
import type { ProposedItem } from "./proposedItemSchema";
import { reviseProposedItem } from "./reviseProposedItem";
import type { ProposalTracker } from "./trackProposal";

async function tryRevise(
	predecessor: Predecessor,
	item: ProposedItem,
): Promise<boolean> {
	const outcome = predecessor.runStarted
		? "started"
		: await reviseProposedItem(predecessor.itemId, item);
	if (outcome === "started")
		console.log(
			chalk.yellow(
				`Item ${formatItemId(predecessor.itemId)} was already started from the earlier preview, so it is left unchanged and this proposal is added as a new item.`,
			),
		);
	return outcome === "revised";
}

export async function saveProposedItem(
	item: ProposedItem,
	tracker: ProposalTracker | undefined,
): Promise<number> {
	const predecessor = await tracker?.findPredecessor();
	if (predecessor && (await tryRevise(predecessor, item))) {
		tracker?.recordCreated(predecessor.itemId);
		await saveItemLines(predecessor.itemId, item);
		console.log(
			chalk.green(
				`Updated item ${formatItemId(predecessor.itemId)} with the revision (it was already created from the earlier preview): ${item.name}`,
			),
		);
		return predecessor.itemId;
	}

	const id = await createItemWithDefaults(item);
	tracker?.recordCreated(id);
	await saveItemLines(id, item);
	console.log(chalk.green(`Added item ${formatItemId(id)}: ${item.name}`));
	return id;
}

async function saveItemLines(id: number, item: ProposedItem) {
	const orm = await getDb();
	if (item.summary) await appendComment(orm, id, item.summary, { type: "why" });
	if (item.prediction)
		await appendComment(orm, id, item.prediction, { type: "prediction" });
	if (item.noPrediction)
		await appendComment(orm, id, item.noPrediction, { type: "no-prediction" });
}
