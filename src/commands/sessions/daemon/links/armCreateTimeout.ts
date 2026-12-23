import { type SessionClient, sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { LinkContext } from "./LinkContext";

type Msg = Record<string, unknown>;

// why: the peer fetches before it answers, which it allows 60s
const RESOLVE_BRANCH_TIMEOUT_MS = 75_000;

const TRANSFER_CREATE_TIMEOUT_MS = 600_000;

export function armCreateTimeout(
	ctx: LinkContext,
	client: SessionClient,
	data: Msg,
	traceId: string,
) {
	const node = ctx.spec.name;
	const timer = setTimeout(
		() => {
			const pending = ctx.relay.pendingCreators;
			const index = pending.findIndex((p) => p.timer === timer);
			if (index === -1) return;
			pending.splice(index, 1);
			daemonLog(`link ${node} ws: ${data.type} timed out (cwd=${data.cwd})`);
			sendTo(client, {
				type: "error",
				message: `Session on ${node} did not start: the peer did not respond.`,
				requestType: data.type,
				traceId,
			});
		},
		createTimeoutMs(ctx, data),
	);
	timer.unref?.();
	ctx.relay.pendingCreators.push({
		client,
		timer,
		traceId,
		requestType: data.type,
	});
}

function createTimeoutMs(ctx: LinkContext, data: Msg): number {
	const base = ctx.deps.createTimeoutMs;
	if (data.type === "resolve-branch")
		return Math.max(base, RESOLVE_BRANCH_TIMEOUT_MS);
	return data.transfer ? Math.max(base, TRANSFER_CREATE_TIMEOUT_MS) : base;
}
