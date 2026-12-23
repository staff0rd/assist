import {
	createLinkPresence,
	type LinkPresenceOptions,
} from "./createLinkPresence";
import { type LinkHello, linkFromHello } from "./linkFromHello";
import { replaceLink } from "./replaceLink";
import { type RankedLink, rankLinks } from "./rankLinks";
import { rememberActivity } from "./rememberActivity";

export type Link<S> = RankedLink & { ws: S; version: string };

export function createLinkState<S>(options: LinkPresenceOptions) {
	const links = new Map<S, Link<S>>();
	const activeAtById = new Map<string, number>();
	const presence = createLinkPresence(options);
	let unnamed = 0;

	return {
		open(ws: S, hello: LinkHello): void {
			const seenAt = presence.seen();
			const link = linkFromHello(ws, hello, seenAt, `unnamed-${++unnamed}`);
			rememberActivity(activeAtById, link);
			replaceLink(links, ws, link);
			presence.linked();
		},
		active(ws: S): void {
			const link = links.get(ws);
			if (link) rememberActivity(activeAtById, link, presence.now());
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
			if (links.size === 0) await presence.awaitLink(awaitReconnect);
			return rankLinks([...links.values()], choice);
		},
	};
}
