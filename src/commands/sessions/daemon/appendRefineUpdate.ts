import type { RefineCriterionUpdate } from "../shared/RefineCriterionUpdate";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import type { TypePromptReply } from "./typePromptReply";

export function appendRefineUpdate(
	session: Session | undefined,
	update: RefineCriterionUpdate,
): TypePromptReply {
	const preview = session?.openPreviewEntries?.find(
		(e) => e.preview.kind === "github-issue-refine",
	)?.preview;
	const target = `${update.repo}#${update.number} criterion ${update.criterion}`;
	if (!session || preview?.kind !== "github-issue-refine") {
		daemonLog(
			`refine-update refused: id=${session?.id ?? "unknown"} has no open refine pane (${target})`,
		);
		return {
			ok: false,
			message: "This session has no open refine pane to update",
		};
	}
	preview.refineUpdates = [...(preview.refineUpdates ?? []), update];
	daemonLog(
		`refine-update: id=${session.id} ${target}${update.revised ? " revised" : ""}${update.reply ? " reply" : ""}${update.flag ? " flag" : ""}`,
	);
	return { ok: true, message: `Updated ${target} in the refine pane` };
}
