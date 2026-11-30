import { useState } from "react";
import { refineApiPaths } from "../../../../../../../github/issue/refine/refineApiPaths";
import type { RefineEvent } from "../../../../../../../github/issue/refine/refineEventRequestSchema";
import { apiFetch } from "../../../../apiFetch";
import { refineEventLabel } from "./refineEventLabel";

export type RefineLastEvent = {
	label: string;
	status: "sending" | "sent" | "failed";
	error?: string;
};

export function useRefineEvents(sessionId: string | undefined) {
	const [last, setLast] = useState<RefineLastEvent | null>(null);

	const send = async (event: RefineEvent) => {
		const label = refineEventLabel(event);
		if (!sessionId)
			return setLast({
				label,
				status: "failed",
				error: "the session is no longer live",
			});
		setLast({ label, status: "sending" });
		try {
			const res = await apiFetch(refineApiPaths.event, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ sessionId, event }),
				capture: false,
			});
			const body = (await res.json().catch(() => ({}))) as { error?: string };
			setLast(
				res.ok
					? { label, status: "sent" }
					: {
							label,
							status: "failed",
							error: body.error ?? `HTTP ${res.status}`,
						},
			);
		} catch (error) {
			setLast({
				label,
				status: "failed",
				error: error instanceof Error ? error.message : String(error),
			});
		}
	};

	return { last, send };
}
