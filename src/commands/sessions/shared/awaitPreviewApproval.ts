import type { PreviewDecision } from "./PreviewDecision";
import { closedPreviewMessage } from "./closedPreviewMessage";
import { deferToDaemon } from "./deferToDaemon";
import { exitNoPreview } from "./exitNoPreview";
import { pendingPreviewMessage } from "./pendingPreviewMessage";
import { previewAwaitingMessage } from "./previewAwaitingMessage";
import type { PreviewOutcome } from "./PreviewOutcome";
import { previewName } from "./previewName";
import { reportPreviewRejection } from "./reportPreviewRejection";
import { supersededPreviewMessage } from "./supersededPreviewMessage";
import {
	type PreviewRequest,
	requestPreviewDecision,
} from "./requestPreviewDecision";

type PreviewApprovalOptions = {
	saveEditedBody?: (body: string) => void;
	rejectionAdvice?: string;
	rejectIsOutcome?: boolean;
	/** The caller finishes its own work after a close, instead of exiting. */
	closeIsOutcome?: boolean;
};

export async function awaitPreviewApproval(
	subject: string,
	request: PreviewRequest,
	options: PreviewApprovalOptions = {},
): Promise<PreviewDecision> {
	if (await deferToDaemon()) process.exit(0);
	console.log(previewAwaitingMessage);

	let outcome: PreviewOutcome;
	try {
		outcome = await requestPreviewDecision(request);
	} catch (error) {
		exitNoPreview(error);
	}

	if (outcome === "superseded") {
		console.log(supersededPreviewMessage);
		process.exit(0);
	}

	if ("pendingPreview" in outcome) {
		console.error(pendingPreviewMessage(outcome.pendingPreview));
		process.exit(1);
	}

	if (outcome.dismissed && !outcome.restart) {
		console.log(closedPreviewMessage(previewName(request), outcome.reason));
		// why: non-zero so a command chained after this one does not run as if approved
		if (!options.closeIsOutcome) process.exit(1);
		return outcome;
	}

	if (outcome.body !== undefined) options.saveEditedBody?.(outcome.body);
	if (outcome.decision === "reject" && !options.rejectIsOutcome)
		reportPreviewRejection(subject, outcome, options.rejectionAdvice);

	return outcome;
}
