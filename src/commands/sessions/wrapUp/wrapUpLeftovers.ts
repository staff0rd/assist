import { failWith } from "../previews/failWith";
import { inWebSession } from "../shared/inWebSession";
import { sendToCurrentSession } from "../target/sendToCurrentSession";

export async function wrapUpLeftovers(
	options: { item?: string[] } = {},
): Promise<void> {
	const items = (options.item ?? []).map((i) => i.trim()).filter(Boolean);
	if (items.length === 0) {
		failWith(
			new Error(
				"A leftovers verdict needs at least one --item. If nothing is left, run `assist sessions wrap-up done` instead.",
			),
		);
		return;
	}
	await sendToCurrentSession("record leftovers for", (sessionId) => ({
		type: "set-leftovers",
		sessionId,
		leftovers: items,
	}));
	if (!inWebSession() || process.exitCode) return;
	console.log(
		`Recorded ${items.length} leftover${items.length === 1 ? "" : "s"}; the session stays open.`,
	);
}
