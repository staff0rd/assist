import type { PreviewDecision } from "./PreviewDecision";
import { announcePreview } from "./announcePreview";
import { closedPreviewMessage } from "./closedPreviewMessage";
import { deferToDaemon } from "./deferToDaemon";
import { exitNoPreview } from "./exitNoPreview";
import { exitUndecided } from "./exitUndecided";
import { previewLabel } from "./previewLabel";
import { previewName } from "./previewName";
import { reportPreviewRejection } from "./reportPreviewRejection";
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
	const title = previewName(request);
	if (await deferToDaemon(title)) process.exit(0);
	const ref = announcePreview(title);

	const outcome = exitUndecided(
		await requestPreviewDecision({ ...request, ref }).catch(exitNoPreview),
	);

	if (outcome.dismissed && !outcome.restart) {
		console.log(closedPreviewMessage(title, outcome.reason, ref));
		// why: non-zero so a command chained after this one does not run as if approved
		if (!options.closeIsOutcome) process.exit(1);
		return outcome;
	}

	if (!outcome.dismissed)
		console.log(`Decision on the preview ${previewLabel(title, ref)}:`);
	if (outcome.body !== undefined) options.saveEditedBody?.(outcome.body);
	if (outcome.decision === "reject" && !options.rejectIsOutcome)
		reportPreviewRejection(subject, outcome, options.rejectionAdvice);

	return outcome;
}
