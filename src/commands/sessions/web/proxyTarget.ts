import type { IncomingMessage } from "node:http";
import { findLinkSpec } from "../shared/loadLinkSpecs";
import { resolveNodeName } from "../shared/resolveNodeName";
import { arrivedOverLink } from "./arrivedOverLink";
import { isLocalOnlyPath } from "./isLocalOnlyPath";

type ProxyTarget =
	| { kind: "local" }
	| { kind: "unknown"; node: string }
	| { kind: "link"; node: string; url: URL };

export function proxyTarget(req: IncomingMessage): ProxyTarget {
	const url = new URL(req.url ?? "/", "http://localhost");
	const node = url.searchParams.get("node");
	if (!url.pathname.startsWith("/api/") || !node) return { kind: "local" };
	if (isLocalOnlyPath(url.pathname)) return { kind: "local" };
	if (arrivedOverLink(req) || node === resolveNodeName())
		return { kind: "local" };
	const link = findLinkSpec(node);
	if (!link) return { kind: "unknown", node };
	url.searchParams.delete("node");
	return {
		kind: "link",
		node,
		url: new URL(`${url.pathname}${url.search}`, link.url),
	};
}
