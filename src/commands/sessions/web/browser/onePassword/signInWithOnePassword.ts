import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../../shared/web";
import { resolveNodeName } from "../../../shared/resolveNodeName";
import { readJsonBody } from "../../readJsonBody";
import { sendSigninToFirefox } from "../sendSigninToFirefox";
import { onePasswordValues } from "./onePasswordValues";
import { parseOnePasswordSignin } from "./parseOnePasswordSignin";
import { refusesOnePassword } from "./refusesOnePassword";
import { sendSigninToPeer } from "./sendSigninToPeer";

/** Reads the login the user chose from this computer's 1Password and sends it to the request, here or on a linked node. The pane never receives the values. */
export async function signInWithOnePassword(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	if (await refusesOnePassword(req, res)) return;
	const chosen = parseOnePasswordSignin(
		await readJsonBody(req).catch(() => undefined),
	);
	if (!chosen) return respondJson(res, 400, { error: "Invalid sign-in" });
	const { request, host, node } = chosen;
	let values: Awaited<ReturnType<typeof onePasswordValues>>;
	try {
		values = await onePasswordValues(chosen);
	} catch (error) {
		// why: the reason names the item, so only the pane is told
		console.log("browser link: a login could not be read from 1Password");
		return respondJson(res, 409, { error: (error as Error).message });
	}
	const submission = { request, host, values };
	const { status, body } =
		node && node !== resolveNodeName()
			? await sendSigninToPeer(node, submission)
			: await sendSigninToFirefox(submission);
	respondJson(res, status, body);
}
