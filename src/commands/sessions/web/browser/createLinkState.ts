import { createLinkWaiters } from "./createLinkWaiters";
import { type LinkHello, linkFromHello } from "./linkFromHello";
import { replaceLink } from "./replaceLink";
import { type RankedLink, rankLinks } from "./rankLinks";
import { relayError } from "./relayError";

export type Link<S> = RankedLink & { ws: S; version: string };

export type LinkStateOptions = {
	recentLinkMs?: number;
	reconnectWaitMs?: number;
	now?: () => number;
};

const noExtension = () =>
	relayError("no assist extension is connected to this web server", 503);

export function createLinkState<S>({
	recentLinkMs = 90_000,
	reconnectWaitMs = 35_000,
	now = Date.now,
}: LinkStateOptions) {
	const links = new Map<S, Link<S>>();
	let lastSeen = now();
	let unnamed = 0;
	const waiters = createLinkWaiters<void>();

	return {
		open(ws: S, hello: LinkHello): void {
			lastSeen = now();
			replaceLink(
				links,
				ws,
				linkFromHello(ws, hello, lastSeen, `unnamed-${++unnamed}`),
			);
			waiters.notify();
		},
		active(ws: S): void {
			const link = links.get(ws);
			if (link) link.activeAt = now();
		},
		close(ws: S): void {
			if (!links.delete(ws)) return;
			lastSeen = now();
		},
		ranked: (): Link<S>[] => rankLinks([...links.values()]),
		async connected(choice?: string): Promise<Link<S>[]> {
			if (links.size === 0) {
				if (now() - lastSeen > recentLinkMs) throw noExtension();
				await waiters.wait(reconnectWaitMs, noExtension);
			}
			return rankLinks([...links.values()], choice);
		},
	};
}
