import type {
	ServeHandler,
	TailscaleServeConfig,
} from "../../sessions/nodes/planServe";
import type { RunServeRequest } from "./RunServeRequest";
import { serveConflict } from "./serveConflict";
import { serveFlag } from "./serveFlag";

/** "served" when the port already serves exactly `target`, "free" when nothing
 * uses it. Any other use refuses, as a Serve write would replace it. */
export function requireFreePort(
	request: RunServeRequest,
	target: string,
	config: TailscaleServeConfig,
): "served" | "free" {
	const { fqdn, tailscalePort, protocol } = request;
	const foreground = Object.values(config.Foreground ?? {}).find(
		(session) => session.TCP?.[tailscalePort],
	);
	const { TCP, Web } = foreground ?? config;
	const tcp = TCP?.[tailscalePort];
	if (!tcp) return "free";

	const flag = serveFlag(tcp);
	const handlers = Object.entries(
		Web?.[`${fqdn}:${tailscalePort}`]?.Handlers ?? {},
	);
	const isOurs = ([path, handler]: [string, ServeHandler]) =>
		flag === protocol &&
		path === "/" &&
		handler.Proxy?.replace("//localhost:", "//127.0.0.1:").replace(
			/\/$/,
			"",
		) === target;
	const others = handlers.filter((entry) => !isOurs(entry));
	if (flag === protocol && others.length === 0)
		return handlers.length > 0 ? "served" : "free";

	throw serveConflict(request, {
		target,
		tcp,
		others,
		keepsOurs: others.length < handlers.length,
		foreground: foreground !== undefined,
	});
}
