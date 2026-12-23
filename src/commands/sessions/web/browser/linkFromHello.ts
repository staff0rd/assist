import type { BrowserIdentity } from "../../../extension/browserLink/types";
import type { RankedLink } from "./rankLinks";

export type LinkHello = {
	version: string;
	browser?: BrowserIdentity;
	activeAgoMs?: number;
	claim?: string;
};

export function linkFromHello<S>(
	ws: S,
	hello: LinkHello,
	at: number,
	fallbackId: string,
): RankedLink & { ws: S; version: string } {
	return {
		ws,
		version: hello.version,
		browser: hello.browser ?? { id: fallbackId, name: "browser" },
		openedAt: at,
		activeAt: hello.activeAgoMs === undefined ? 0 : at - hello.activeAgoMs,
	};
}
