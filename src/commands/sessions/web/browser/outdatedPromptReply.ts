import type {
	BrowserReply,
	PromptAnswer,
} from "../../../extension/browserLink/types";
import { grantRefusal } from "../../../extension/siteGrant/grantRefusal";
import { asksForGrant } from "./asksForGrant";

/** What a command is told when its prompt is in an extension that takes no answers; undefined when only Firefox can give this one. */
export function outdatedPromptReply(
	answer: PromptAnswer,
	wants: string,
): BrowserReply | undefined {
	if (answer === "deny" && !asksForGrant(wants))
		return { ok: true, result: { tabUrl: "", outcome: "declined" } };
	if (answer !== "deny" && answer !== "close") return undefined;
	const error = grantRefusal(answer === "deny" ? "denied" : "closed", wants);
	return error ? { ok: false, error } : undefined;
}
