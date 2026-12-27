import type { PrPreview } from "../../shared/SessionInfoBase";
import { answersOf } from "./answersOf";
import { browserReplyText } from "./browserReplyText";
import { checkReplyText } from "./checkReplyText";
import { questionReplies } from "./questionReplies";
import { signOffText } from "./signOffText";

export function paneEchoText(
	preview: PrPreview,
	d: Record<string, unknown>,
): string {
	switch (preview.kind) {
		case "check":
			return checkReplyText(answersOf(d));
		case "question":
			return questionReplies(preview, d)
				.map((reply) => reply.answer)
				.join("\n\n");
		case "browser-request":
			return browserReplyText(preview.body, d);
		case "ask":
		case "new-session":
		case "backlog-item":
		case "rule":
		case "design":
			return signOffText(d);
		default:
			return "";
	}
}
