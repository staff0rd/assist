import type { PendingRuleChange } from "../../../../../rules/types";
import { apiFetch } from "../../apiFetch";
import type { ProxyBlipGate } from "../../createProxyBlipGate";
import { withNode } from "../../withNode";

export async function fetchRuleChanges(
	cwd: string,
	node: string | undefined,
	blipGate: ProxyBlipGate,
	signal: AbortSignal,
): Promise<PendingRuleChange[] | undefined> {
	const res = await apiFetch(
		withNode(`/api/rules/changes?cwd=${encodeURIComponent(cwd)}`, node),
		{ blipGate, signal },
	);
	if (!res.ok) return undefined;
	const body = (await res.json()) as { changes?: PendingRuleChange[] };
	return body.changes ?? [];
}
