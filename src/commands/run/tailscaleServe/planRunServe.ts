import type { TailscaleServeConfig } from "../../sessions/nodes/planServe";
import type { RunServeRequest } from "./RunServeRequest";
import { requireFreePort } from "./requireFreePort";

export function planRunServe(
	request: RunServeRequest,
	config: TailscaleServeConfig,
): { args?: string[]; outcome: string } {
	const { fqdn, port, tailscalePort, protocol } = request;
	const scheme = protocol === "https" ? "https+insecure" : "http";
	const target = `${scheme}://127.0.0.1:${port}`;
	const outcome = `${protocol}://${fqdn}:${tailscalePort}`;
	return requireFreePort(request, target, config) === "served"
		? { outcome }
		: {
				args: ["serve", "--bg", `--${protocol}=${tailscalePort}`, target],
				outcome,
			};
}
