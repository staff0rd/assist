import type { IncomingMessage } from "node:http";
import { networkInterfaces } from "node:os";
import { detectPlatform } from "../../../../../lib/detectPlatform";
import { tailscaleStatus } from "../../../nodes/tailscaleStatus";
import { arrivedOverLink } from "../../arrivedOverLink";
import { isAppOrigin } from "../../isAppOrigin";

const plain = (address: string): string =>
	address
		.trim()
		.toLowerCase()
		.replace(/^::ffff:/, "")
		.replace(/%.*$/, "");

function interfaceAddresses(): string[] {
	return Object.values(networkInterfaces()).flatMap((addresses) =>
		(addresses ?? []).map(({ address }) => plain(address)),
	);
}

/** Under WSL, Tailscale runs on the Windows side of the same computer, so its addresses are on no interface here. */
async function windowsTailscaleAddresses(): Promise<string[]> {
	if (detectPlatform() !== "wsl") return [];
	const status = await tailscaleStatus().catch(() => undefined);
	return (status?.Self?.TailscaleIPs ?? []).map(plain);
}

/** Every address the request came through, or undefined when a proxy left out whom it was for. */
function addressesOf(req: IncomingMessage): string[] | undefined {
	const forwardedFor = [req.headers["x-forwarded-for"] ?? []].flat();
	if (req.headers["x-forwarded-host"] && forwardedFor.length === 0)
		return undefined;
	const { remoteAddress } = req.socket;
	if (!remoteAddress) return undefined;
	return [remoteAddress, ...forwardedFor.join(",").split(",")]
		.map(plain)
		.filter(Boolean);
}

/** Whether the request is from a browser on this computer, rather than a phone, another computer or a linked node. */
export async function isOnThisComputer(req: IncomingMessage): Promise<boolean> {
	if (arrivedOverLink(req) || isAppOrigin(req.headers.origin)) return false;
	const addresses = addressesOf(req);
	if (!addresses) return false;
	const own = new Set(interfaceAddresses());
	const others = addresses.filter(
		(address) =>
			!own.has(address) && address !== "::1" && !address.startsWith("127."),
	);
	if (others.length === 0) return true;
	const windows = await windowsTailscaleAddresses();
	return others.every((address) => windows.includes(address));
}
