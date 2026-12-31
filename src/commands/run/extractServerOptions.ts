import type { RunConfig } from "../../shared/types";
import { extractOption } from "./extractOption";
import { extractOptionalValueFlag } from "./extractOptionalValueFlag";
import { parsePort } from "./parsePort";
import { parseProtocol } from "./parseProtocol";

type ServerOptions = Pick<
	RunConfig,
	"server" | "port" | "protocol" | "path" | "tailscale"
>;

export function extractServerOptions(args: string[]): {
	options: ServerOptions;
	remaining: string[];
} {
	const port = extractOption(args, "--port");
	const protocol = extractOption(port.remaining, "--protocol");
	const path = extractOption(protocol.remaining, "--path");
	const tailscale = extractOption(path.remaining, "--tailscale-port");
	const server = extractOptionalValueFlag(tailscale.remaining, "--server");
	const tailscalePort = parsePort(tailscale.value, "--tailscale-port");
	return {
		options: {
			server: server.value,
			port: parsePort(port.value),
			protocol: parseProtocol(protocol.value),
			path: path.value,
			tailscale:
				tailscalePort === undefined ? undefined : { port: tailscalePort },
		},
		remaining: server.remaining,
	};
}
