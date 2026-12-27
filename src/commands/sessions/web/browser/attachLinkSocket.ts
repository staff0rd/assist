import type { LinkSocket } from "./LinkSocket";
import type { LinkParts } from "./LinkParts";
import { linkMessageHandler } from "./linkMessageHandler";

/** Follows an extension's socket until it closes. */
export function attachLinkSocket(parts: LinkParts<LinkSocket>) {
	const onMessage = linkMessageHandler(parts);
	return (ws: LinkSocket): void => {
		ws.on("message", (data) => onMessage(ws, data));
		ws.on("close", () => {
			console.log("browser link: socket closed");
			parts.state.close(ws);
			parts.replies.dropSocket(ws);
			parts.raises.windowMayHaveClosed();
		});
	};
}
