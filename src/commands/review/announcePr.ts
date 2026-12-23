import { loadConfig } from "../../shared/loadConfig";
import { recordAnnounceChoice } from "../prs/recordAnnounceChoice";
import { requestPromptSession } from "../sessions/shared/requestPromptSession";
import { startChainedSession } from "./startChainedSession";

export function announcePr(prNumber: number): Promise<void> {
	return startChainedSession(
		`a Slack announce session for PR #${prNumber}`,
		() => {
			recordAnnounceChoice(prNumber);
			return requestPromptSession(`/prs-slack ${prNumber}`, process.cwd(), {
				inPlace: true,
				harness: loadConfig().harness.engine,
			});
		},
	);
}
