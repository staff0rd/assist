import { randomUUID } from "node:crypto";
import { refineFlagSchema } from "../../github/issue/refine/refineFlagSchema";
import { sendTo } from "./broadcast";
import { type Handler, routed } from "./routed";

const optionalText = (value: unknown) =>
	typeof value === "string" && value.trim() ? value : undefined;

export const handleRefineUpdate: Handler = routed((client, m, d) => {
	const reply = m.prPreview.appendRefineUpdate(String(d.sessionId), {
		id: randomUUID(),
		repo: String(d.repo),
		number: Number(d.number),
		criterion: Number(d.criterion),
		revised: optionalText(d.revised),
		reply: optionalText(d.reply),
		flag: refineFlagSchema.safeParse(d.flag).data,
	});
	sendTo(client, {
		type: "refine-update-result",
		...reply,
		requestId: d.requestId,
	});
});
