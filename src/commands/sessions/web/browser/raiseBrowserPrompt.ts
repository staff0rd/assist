import { respondJson } from "../../../../shared/web";
import { browserLink } from "./browserLink";
import { cliOnly } from "./cliOnly";

const RAISE_TIMEOUT_MS = 10_000;

export const raiseBrowserPrompt = cliOnly(async (body, _req, res) => {
	const id = (body as { id?: unknown } | undefined)?.id;
	if (typeof id !== "string")
		return respondJson(res, 400, { error: "Invalid raise request" });
	const reply = await browserLink
		.showPrompt(id, RAISE_TIMEOUT_MS)
		.catch((error: Error) => ({ ok: false as const, error: error.message }));
	if (reply.ok) return respondJson(res, 200, { ok: true });
	console.log(`browser link: could not show the prompt: ${reply.error}`);
	respondJson(res, 502, { error: reply.error });
});
