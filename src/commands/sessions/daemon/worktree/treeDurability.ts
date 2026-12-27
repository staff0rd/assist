import { existsSync } from "node:fs";
import { type GitResult, gitResult, gitSyncResult } from "./git";
import { holdsNoCheckout } from "./holdsNoCheckout";
import { commitsHeldElsewhere } from "./commitsHeldElsewhere";
import { liveItemTreeHead } from "./liveItemTreeHead";
import { unpublishedDocsImages } from "./unpublishedDocsImages";

type TreeState = {
	dirty: boolean;
	localOnlyCommits: boolean;
};

export type Durability =
	| { durable: true; gone?: boolean }
	| { durable: false; reason: string };

const treeIsGone: Durability = { durable: true, gone: true };

export function treeDurability(state: TreeState): Durability {
	if (state.dirty) return { durable: false, reason: "uncommitted changes" };
	if (state.localOnlyCommits)
		return { durable: false, reason: "unpushed commits" };
	return { durable: true };
}

function* durabilityProbes(
	cwd: string,
	itemTreeHead?: string,
): Generator<string[], Durability, GitResult> {
	const status = yield ["status", "--porcelain"];
	if (!status.ok && notACheckout(cwd, status.error)) return treeIsGone;
	if (!status.ok)
		return { durable: false, reason: `tree state unreadable: ${status.error}` };
	const dirty = status.out !== "";
	if (!dirty && (yield* unpublishedDocsImages(cwd)))
		return { durable: false, reason: "unpublished docs images" };
	return treeDurability({
		dirty,
		localOnlyCommits: !(yield* commitsHeldElsewhere(itemTreeHead)),
	});
}

function notACheckout(cwd: string, error: string): boolean {
	return holdsNoCheckout(cwd) && /not a git repository/i.test(error);
}

export async function checkDurability(
	cwd: string,
	itemTree?: string,
): Promise<Durability> {
	if (!existsSync(cwd)) return treeIsGone;
	const probes = durabilityProbes(cwd, await liveItemTreeHead(itemTree));
	let step = probes.next();
	while (!step.done) step = probes.next(await gitResult(cwd, step.value));
	return step.value;
}

export function checkDurabilitySync(cwd: string): Durability {
	if (!existsSync(cwd)) return treeIsGone;
	const probes = durabilityProbes(cwd);
	let step = probes.next();
	while (!step.done) step = probes.next(gitSyncResult(cwd, step.value));
	return step.value;
}
