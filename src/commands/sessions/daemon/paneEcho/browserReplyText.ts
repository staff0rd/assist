import { browserDenial } from "../../shared/browserDenial";
import { browserAnswerIn } from "../../shared/browserAnswerIn";
import { parseBrowserRequestBody } from "../../shared/parseBrowserRequestBody";

/** The user's answer to a browser request, in words. */
export function browserReplyText(
	body: string,
	d: Record<string, unknown>,
): string {
	const answer = browserAnswerIn(d.answers);
	const wants = parseBrowserRequestBody(body)?.wants;
	if (!answer || !wants) return "";
	if (answer === "deny") return browserDenial.text(wants);
	const later =
		answer === "allow-hour" ? ", and later scripts there for 1 hour" : "";
	return `Allowed assist to ${wants}${later}`;
}
