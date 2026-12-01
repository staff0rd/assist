import { EventEmitter } from "node:events";
import type { Socket } from "node:net";
import { routeToLink } from "../../commands/sessions/daemon/links/routeToLink";

/** A daemon socket whose requests go through routeToLink on a daemon with no links. */
export function unlinkedDaemonSocket(localNode = "work-win"): Socket {
	const socket = new EventEmitter() as Socket;
	const client = {
		send: (data: string) => socket.emit("data", Buffer.from(`${data}\n`)),
	};
	socket.write = ((line: string) => {
		routeToLink(new Map(), localNode, client, JSON.parse(line));
		return true;
	}) as Socket["write"];
	socket.destroy = (() => socket) as Socket["destroy"];
	return socket;
}
