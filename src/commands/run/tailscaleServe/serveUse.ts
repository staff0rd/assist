import type {
	ServeHandler,
	ServeTcpHandler,
} from "../../sessions/nodes/planServe";
import { serveFlag } from "./serveFlag";

function describeHandler(handler: ServeHandler): string {
	if (handler.Proxy) return handler.Proxy;
	if (handler.Path) return `the files in ${handler.Path}`;
	if (handler.Redirect) return `a redirect to ${handler.Redirect}`;
	return "a fixed text response";
}

/** What a Serve port sends to, naming its protocol when it is not `protocol`. */
export function serveUse(
	tcp: ServeTcpHandler,
	handlers: [path: string, handler: ServeHandler][],
	protocol: string,
): string {
	if (tcp.TCPForward) return `${tcp.TCPForward} over TCP`;
	const uses = handlers.map(([path, handler]) =>
		path === "/"
			? describeHandler(handler)
			: `${describeHandler(handler)} at ${path}`,
	);
	const flag = serveFlag(tcp);
	const via = flag === protocol ? "" : ` over ${flag.toUpperCase()}`;
	return `${uses.join(" and ") || "another host name"}${via}`;
}
