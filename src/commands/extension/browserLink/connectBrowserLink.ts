import {
	assistServerUrl,
	SERVER_URL_KEY,
} from "../sendToAssist/assistServerUrl";
import { browserApi } from "./browserApi";
import { BROWSER_LINK_ALARM, BROWSER_LINK_PATH } from "./types";
import { sendLinkMessage } from "./sendLinkMessage";
import { answerRelayRequest } from "./answerRelayRequest";
import { buildLinkHello } from "./buildLinkHello";
import { watchBrowserActivity } from "./watchBrowserActivity";
import { storeActiveAt } from "./storeActiveAt";
import { storedActiveAt } from "./storedActiveAt";

const RECONNECT_MS = 5_000;

let socket: WebSocket | undefined;
let opening: Promise<void> | undefined;
let lastActiveAt: number | undefined;

function markActive(): void {
	lastActiveAt = Date.now();
	storeActiveAt(lastActiveAt);
	if (socket) sendLinkMessage(socket, { type: "active" });
	ensureSocket();
}

export function connectBrowserLink(): void {
	const api = browserApi();
	if (!api) return;
	api.alarms?.create(BROWSER_LINK_ALARM, { periodInMinutes: 0.5 });
	api.alarms?.onAlarm.addListener((alarm) => {
		if (alarm.name === BROWSER_LINK_ALARM) ensureSocket();
	});
	watchBrowserActivity(api, markActive);
	api.runtime.onUpdateAvailable?.addListener(() => api.runtime.reload?.());
	api.storage?.onChanged.addListener((changes) => {
		if (SERVER_URL_KEY in changes) socket?.close();
	});
	ensureSocket();
}

function ensureSocket(): void {
	if (opening || (socket && socket.readyState <= WebSocket.OPEN)) return;
	opening = openSocket().finally(() => {
		opening = undefined;
	});
}

async function openSocket(): Promise<void> {
	const server = await assistServerUrl();
	lastActiveAt ??= await storedActiveAt();
	const hello = await buildLinkHello(browserApi(), () => lastActiveAt);
	const ws = new WebSocket(
		`${server.replace(/^http/, "ws")}${BROWSER_LINK_PATH}`,
	);
	socket = ws;
	ws.addEventListener("open", () => sendLinkMessage(ws, hello()));
	ws.addEventListener(
		"message",
		(event) => void answerRelayRequest(ws, event.data),
	);
	ws.addEventListener("close", () => {
		if (socket !== ws) return;
		socket = undefined;
		setTimeout(ensureSocket, RECONNECT_MS);
	});
}
