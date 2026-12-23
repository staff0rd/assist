import { webSessionId } from "../slack/webSessionId";
import { announceChoices } from "./announceChoices";
import { fetchPrLink } from "./fetchPrLink";

export function recordAnnounceChoice(prNumber: number): void {
	if (!webSessionId()) return;
	try {
		announceChoices.record(fetchPrLink(prNumber));
	} catch (error) {
		console.error(
			`Warning: could not record the choice to announce PR #${prNumber}, so its Slack message will need approval: ${
				error instanceof Error ? error.message : String(error)
			}`,
		);
	}
}
