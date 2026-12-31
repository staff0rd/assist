import type { ServeTcpHandler } from "../../sessions/nodes/planServe";

export function serveFlag(tcp: ServeTcpHandler): string {
	if (tcp.HTTPS) return "https";
	if (tcp.HTTP) return "http";
	return tcp.TerminateTLS ? "tls-terminated-tcp" : "tcp";
}
