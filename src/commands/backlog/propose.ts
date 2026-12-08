import { ensureRemoteOrigin } from "./ensureRemoteOrigin";
import { refuseConfirmedInSession } from "./propose/refuseConfirmedInSession";
import { readProposedItem } from "./propose/readProposedItem";
import { refuseMissingPrediction } from "./propose/refuseMissingPrediction";
import { refuseMissingSummary } from "./propose/refuseMissingSummary";
import { reviewProposal } from "./propose/reviewProposal";
import { saveProposedItem } from "./propose/saveProposedItem";
import { startProposedRun } from "./propose/startProposedRun";
import { type ProposalTracker, trackProposal } from "./propose/trackProposal";
import { exitNoPreview } from "../sessions/shared/exitNoPreview";

type ProposeOptions = {
	json: string;
	confirmed?: boolean;
};

export async function propose(options: ProposeOptions): Promise<void> {
	if (!ensureRemoteOrigin()) return;

	const sessionId =
		process.env.ASSIST_SESSION === "1"
			? process.env.ASSIST_SESSION_ID
			: undefined;

	if (refuseConfirmedInSession(sessionId, options.confirmed)) return;

	const item = await readProposedItem(options.json);
	if (refuseMissingPrediction(item)) return;
	if (await refuseMissingSummary(item, sessionId)) return;

	let tracker: ProposalTracker | undefined;
	try {
		tracker = sessionId ? trackProposal(sessionId) : undefined;
	} catch (error) {
		exitNoPreview(error);
	}
	try {
		const approval = await reviewProposal(
			item,
			sessionId,
			options.confirmed === true,
			tracker?.knownPredecessor(),
		);
		if (!approval) return;

		const id = await saveProposedItem(item, tracker);
		if (approval.autostart) {
			tracker?.recordRunStarted(id);
			await startProposedRun(id, approval);
		}
	} finally {
		tracker?.close();
	}
}
