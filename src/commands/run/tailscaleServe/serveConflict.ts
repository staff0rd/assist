import type {
	ServeHandler,
	ServeTcpHandler,
} from "../../sessions/nodes/planServe";
import type { RunServeRequest } from "./RunServeRequest";
import { ServeRefusalError } from "./ServeRefusalError";
import { serveFlag } from "./serveFlag";
import { serveRemoval } from "./serveRemoval";
import { serveUse } from "./serveUse";

type Clash = {
	target: string;
	tcp: ServeTcpHandler;
	others: [path: string, handler: ServeHandler][];
	keepsOurs: boolean;
	foreground: boolean;
};

export function serveConflict(
	{ port, tailscalePort, protocol }: RunServeRequest,
	{ target, tcp, others, keepsOurs, foreground }: Clash,
): ServeRefusalError {
	const flag = serveFlag(tcp);
	const use = serveUse(tcp, others, protocol);
	const wanted =
		flag !== protocol || use.includes(`:${port}`)
			? `${target} over ${protocol.toUpperCase()}`
			: `port ${port}`;
	const fix = foreground
		? [
				"Choose another tailscale.port, or stop the `tailscale serve` command that is running in the foreground.",
			]
		: [
				"Choose another tailscale.port, or remove that entry:",
				...serveRemoval(
					`--${flag}=${tailscalePort}`,
					others.map(([path]) => path),
					keepsOurs,
				),
			];
	return new ServeRefusalError(
		`Tailscale Serve already sends port ${tailscalePort} to ${use}, not ${wanted}.`,
		fix,
	);
}
