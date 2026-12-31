import type { RunConfig } from "../../../shared/types";
import { ServeRefusalError } from "./ServeRefusalError";

export function requireDistinctPorts(
	port: RunConfig["port"],
	tailscalePort: number,
): number {
	if (port === undefined)
		throw new ServeRefusalError("tailscale.port is set without port.", [
			"Set port to the port the server listens on.",
		]);
	if (port === tailscalePort)
		throw new ServeRefusalError(`port and tailscale.port are both ${port}.`, [
			"Make the server listen on another port and set port to it.",
		]);
	return port;
}
