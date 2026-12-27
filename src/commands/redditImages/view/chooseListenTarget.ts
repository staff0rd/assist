import { isIPv4 } from "node:net";
import { detectPlatform } from "../../../lib/detectPlatform";
import { type ListenTarget, LOCALHOST } from "../../../shared/startWebServer";
import { runningStatus } from "../../sessions/nodes/runningStatus";
import {
	type TailscaleStatus,
	tailscaleStatus,
} from "../../sessions/nodes/tailscaleStatus";
import { findBindError } from "./findBindError";

const DEFAULT_DEPS = {
	status: tailscaleStatus,
	findBindError,
	platform: detectPlatform,
};

function localOnly(localOnlyReason: string) {
	return { ...LOCALHOST, localOnlyReason };
}

/** This computer's Tailscale address, or localhost with the reason that address cannot be used. */
export async function chooseListenTarget(
	deps = DEFAULT_DEPS,
): Promise<
	ListenTarget & { localOnlyReason?: string; alsoLocalhost?: boolean }
> {
	let status: TailscaleStatus | string;
	try {
		status = await runningStatus(deps.status);
	} catch (error) {
		return localOnly(
			`could not get Tailscale's status: ${(error as Error).message}`,
		);
	}
	if (typeof status === "string")
		return localOnly(status.replace(/^skipped, /, ""));
	const address = status.Self?.TailscaleIPs?.find((ip) => isIPv4(ip));
	if (!address)
		return localOnly("Tailscale reports no IPv4 address for this computer");
	const bindError = await deps.findBindError(address);
	if (bindError)
		return localOnly(
			`the Tailscale address ${address} cannot be used from here (${bindError}); in WSL it can belong to Windows`,
		);
	const hostname = status.Self?.DNSName?.replace(/\.$/, "");
	const resolves = status.CurrentTailnet?.MagicDNSEnabled !== false;
	return {
		address,
		linkHost: hostname && resolves ? hostname : address,
		// why: Windows cannot reach a WSL server on this computer's own Tailscale address, only on 127.0.0.1
		alsoLocalhost: deps.platform() === "wsl",
	};
}
