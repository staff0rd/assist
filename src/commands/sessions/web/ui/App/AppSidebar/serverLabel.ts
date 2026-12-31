import type { SessionInfo } from "../../types";

/** The host and port a server's link opens, or its bare port with no Tailscale link. */
export function serverLabel({
	port,
	tailscaleUrl,
}: Pick<SessionInfo, "port" | "tailscaleUrl">): string {
	if (!tailscaleUrl) return `:${port}`;
	const url = new URL(tailscaleUrl);
	const served = url.port || (url.protocol === "https:" ? "443" : "80");
	return `${url.hostname.split(".")[0]}:${served}`;
}
