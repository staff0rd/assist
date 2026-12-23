import { newTraceId } from "../../shared/newTraceId";
import { type SessionClient, sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import { unavailableReason } from "./describeLink";
import type { LinkContext } from "./LinkContext";
import { pinnedSuffix } from "./pinCreate";
import { sendToLink } from "./setLinkState";
import { toPeerMessage } from "./toPeerMessage";
import { armCreateTimeout } from "./armCreateTimeout";

type Msg = Record<string, unknown>;

export function forwardLinkCreate(
	ctx: LinkContext,
	client: SessionClient,
	data: Msg,
): void {
	const node = ctx.spec.name;
	if (!ctx.greeted) {
		const reason = unavailableReason(ctx);
		daemonLog(`link ${node} ws: refusing ${data.type}: ${reason}`);
		const pinned =
			typeof data.pinnedOrigin === "string" ? `.${pinnedSuffix(node)}` : "";
		sendTo(client, {
			type: "error",
			message: `${node} unavailable: ${reason}${pinned}`,
			requestType: data.type,
			traceId: data.traceId,
		});
		return;
	}
	const traceId =
		typeof data.traceId === "string" ? data.traceId : newTraceId();
	daemonLog(
		`link ${node} ws: routing ${data.type} (cwd=${data.cwd ?? "default"}) trace=${traceId}`,
	);
	armCreateTimeout(ctx, client, data, traceId);
	sendToLink(ctx, { ...toPeerMessage(data), traceId });
}
