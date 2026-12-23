import { createRequestFrom } from "./createRequestFrom";
import { daemonLog } from "./daemonLog";
import { joinStream } from "./joinStream";
import type { SpawnResult } from "./replyCreated";
import type { SessionManager } from "./SessionManager";
import { spawnContextFrom } from "./spawnContextFrom";
import { sessionBlocker } from "./sessionBlocker";
import { spawnTransferredPrompt } from "./transfer/spawnTransferredPrompt";
import { spawnOnBranch } from "./worktree/spawnOnBranch";

export function spawnCreate(
	m: SessionManager,
	d: Record<string, unknown>,
): SpawnResult | Promise<SpawnResult> {
	const transferred = spawnTransferredPrompt(m, d);
	if (transferred) return transferred;
	const request = createRequestFrom(d);
	const { prompt, design, auto, harness, model } = request;
	if (design)
		daemonLog(`create: design session (cwd=${(d.cwd as string) ?? ""})`);
	if (harness)
		daemonLog(
			`create: ${harness} session${model ? ` on ${model}` : ""} (cwd=${(d.cwd as string) ?? ""})`,
		);
	const joinSessionId = design
		? undefined
		: (d.joinSessionId as string | undefined);
	if (joinSessionId)
		return joinStream(m, joinSessionId, {
			prompt,
			harness,
			auto: auto === true,
		});
	const blocker = sessionBlocker(harness, design === true);
	if (blocker) {
		daemonLog(`create: refused, ${blocker.replaceAll("\n", " ")}`);
		return { error: blocker };
	}
	const context = spawnContextFrom(d);
	if (typeof d.branch === "string" && d.branch)
		return spawnOnBranch(
			(placed) => m.spawn(placed, context),
			request,
			d.branch,
		);
	return m.spawn(request, context);
}
