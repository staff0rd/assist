import type { NodesState, SessionInfo } from "../../types";
import { normaliseUrlPath } from "./normaliseUrlPath";
import { portUrl } from "./portUrl";

export function serverLinkTarget(
	session: SessionInfo & { port: number },
	nodes: NodesState | null,
): { url: string; title: string } {
	const { port, node, protocol, urlPath, tailscaleUrl } = session;
	if (tailscaleUrl) {
		const url = `${tailscaleUrl}${normaliseUrlPath(urlPath)}`;
		return { url, title: `${url}, served from port ${port}` };
	}
	const { url, remote } = portUrl(port, node, nodes, protocol, urlPath);
	return {
		url,
		title: remote
			? `Opens ${url} on ${node}; the dev server must listen on the tailnet (e.g. --host 0.0.0.0)`
			: url,
	};
}
