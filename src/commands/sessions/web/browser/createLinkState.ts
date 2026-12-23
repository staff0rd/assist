import {
	createLinkPresence,
	type LinkPresenceOptions,
} from "./createLinkPresence";
import type { BrowserChoice } from "../../../extension/browserLink/types";
import { type LinkHello, linkFromHello } from "./linkFromHello";
import { pickLink } from "./pickLink";
import { replaceLink } from "./replaceLink";
import { type RankedLink, rankLinks } from "./rankLinks";
import { rememberActivity } from "./rememberActivity";

export type Link<S> = RankedLink & { ws: S; version: string };

export function createLinkState<S>(options: LinkPresenceOptions) {
	const links = new Map<S, Link<S>>();
	const activeAtById = new Map<string, number>();
	const presence = createLinkPresence(options);
	let unnamed = 0;
	const ranked = () => rankLinks([...links.values()]);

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
			const link = links.get(ws);
			if (!link) return;
			links.delete(ws);
			presence.disconnected(link.browser);
		},
		browserId: (ws: S): string | undefined => links.get(ws)?.browser.id,
		ranked,
		/** The browser a command is for, waiting briefly for one that just dropped. */
		async find(choice: BrowserChoice): Promise<Link<S>> {
			const pick = () => pickLink(ranked(), choice);
			return pick() ?? (await presence.awaitLink(choice, pick));
		},
		/** The same without waiting, and naming the other browsers when it isn't there. */
		async findNow(choice: BrowserChoice): Promise<Link<S>> {
			const link = pickLink(ranked(), choice);
			if (link) return link;
			const others = ranked().map(({ browser }) => browser);
			throw await presence.missingError(choice, others);
		},
	};
}
