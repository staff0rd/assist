import type { SessionClient } from "./broadcast";
import { inheritAutopilot } from "./inheritAutopilot";
import { inheritYolo } from "./inheritYolo";
import { resolvePinnedCwd } from "./links/resolvePinnedCwd";
import {
	replyCreateFailed,
	replyCreated,
	type SpawnResult,
} from "./replyCreated";
import type { SessionManager } from "./SessionManager";

type Msg = Record<string, unknown>;
type Handler = (
	client: SessionClient,
	manager: SessionManager,
	data: Msg,
) => void;

export function creator(
	isNew: boolean,
	spawn: (m: SessionManager, d: Msg) => SpawnResult | Promise<SpawnResult>,
): Handler {
	return (client, m, d) => {
		inheritYolo(d, m.session);
		inheritAutopilot(d, m.session);
		if (m.links.route(client, d)) return;
		const pinError = resolvePinnedCwd(d);
		if (pinError) return replyCreated(client, d, isNew, { error: pinError });
		let result: SpawnResult | Promise<SpawnResult>;
		try {
			result = spawn(m, d);
		} catch (error) {
			replyCreateFailed(client, d, isNew, error);
			return;
		}
		if (result instanceof Promise)
			result.then(
				(resolved) => replyCreated(client, d, isNew, resolved),
				(error: unknown) => replyCreateFailed(client, d, isNew, error),
			);
		else replyCreated(client, d, isNew, result);
	};
}
