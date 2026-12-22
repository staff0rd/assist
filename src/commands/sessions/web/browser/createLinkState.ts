import { createLinkWaiters } from "./createLinkWaiters";
import { type LinkHello, linkFromHello } from "./linkFromHello";
import { replaceLink } from "./replaceLink";
import { type RankedLink, rankLinks } from "./rankLinks";
import { relayError } from "./relayError";
import { rememberActivity } from "./rememberActivity";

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
	const activeAtById = new Map<string, number>();
	let lastSeen = now();
	let unnamed = 0;
	const waiters = createLinkWaiters<void>();

	return {
		open(ws: S, hello: LinkHello): void {
			lastSeen = now();
			const link = linkFromHello(ws, hello, lastSeen, `unnamed-${++unnamed}`);
			rememberActivity(activeAtById, link);
			replaceLink(links, ws, link);
			waiters.notify();
		},
		active(ws: S): void {
			const link = links.get(ws);
			if (link) rememberActivity(activeAtById, link, now());
		},
		close(ws: S): void {
			if (!links.delete(ws)) return;
			lastSeen = now();
		},
		browserId: (ws: S): string | undefined => links.get(ws)?.browser.id,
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
