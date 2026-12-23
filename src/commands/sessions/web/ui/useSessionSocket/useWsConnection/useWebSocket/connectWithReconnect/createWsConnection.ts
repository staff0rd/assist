import { apiWsUrl } from "../../../../apiUrl";
import { dashboardUse } from "../../../dashboardUse";
import { handleWsMessage } from "./createWsConnection/handleWsMessage";
import { parseWsFrame } from "./createWsConnection/parseWsFrame";
import type { WsDispatch } from "../WsDispatch";

type WsLifecycle = {
	onOpen?: () => void;
	onClose?: () => void;
};

export function createWsConnection(
	d: WsDispatch,
	lifecycle: WsLifecycle = {},
): WebSocket {
	const ws = new WebSocket(apiWsUrl("/ws"));

	ws.onopen = () => {
		lifecycle.onOpen?.();
		ws.send(JSON.stringify({ type: "hello" }));
		ws.send(JSON.stringify({ type: "history" }));
		ws.send(JSON.stringify(dashboardUse.openedMessage()));
	};

	ws.onmessage = (e) => {
		const msg = parseWsFrame(e.data);
		if (msg) handleWsMessage(msg, d);
	};

	ws.onclose = () => lifecycle.onClose?.();

	return ws;
}
