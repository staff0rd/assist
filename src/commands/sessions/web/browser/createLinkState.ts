import { createLinkPresence } from "./createLinkPresence";
import { createLinkWaiters } from "./createLinkWaiters";
import { type LinkHello, linkFromHello } from "./linkFromHello";
import { replaceLink } from "./replaceLink";
import { type RankedLink, rankLinks } from "./rankLinks";
import { rememberActivity } from "./rememberActivity";

export type Link<S> = RankedLink & { ws: S; version: string };

export type LinkStateOptions = {
	recentLinkMs?: number;
	reconnectWaitMs?: number;
	now?: () => number;
};

export function createLinkState<S>({
	recentLinkMs = 90_000,
	reconnectWaitMs = 1_000,
	now = Date.now,
}: LinkStateOptions) {
	const links = new Map<S, Link<S>>();
	const activeAtById = new Map<string, number>();
	const presence = createLinkPresence(recentLinkMs, now);
	let unnamed = 0;
	const waiters = createLinkWaiters<void>();

	return {
		open(ws: S, hello: LinkHello): void {
			const seenAt = presence.seen();
			const link = linkFromHello(ws, hello, seenAt, `unnamed-${++unnamed}`);
			rememberActivity(activeAtById, link);
			replaceLink(links, ws, link);
			waiters.notify();
		},
		active(ws: S): void {
			const link = links.get(ws);
			if (link) rememberActivity(activeAtById, link, now());
		},
		close(ws: S): void {
			if (links.delete(ws)) presence.disconnected();
		},
		browserId: (ws: S): string | undefined => links.get(ws)?.browser.id,
		ranked: (): Link<S>[] => rankLinks([...links.values()]),
		async connected(
			choice?: string,
			{ awaitReconnect = true } = {},
		): Promise<Link<S>[]> {
			if (links.size === 0) {
				if (!awaitReconnect || !presence.isRecent())
					throw presence.missingError();
				await waiters.wait(reconnectWaitMs, presence.missingError);
			}
			return rankLinks([...links.values()], choice);
		},
	};
}
