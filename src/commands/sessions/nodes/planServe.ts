import { tailnetFqdn } from "./tailnetFqdn";
import type { TailscaleStatus } from "./tailscaleStatus";

export type ServeHandler = {
	Proxy?: string;
	Path?: string;
	Text?: string;
	Redirect?: string;
};

export type ServeTcpHandler = {
	HTTP?: boolean;
	HTTPS?: boolean;
	TCPForward?: string;
	TerminateTLS?: string;
};

export type TailscaleServeConfig = {
	TCP?: Record<string, ServeTcpHandler> | null;
	Web?: Record<
		string,
		{ Handlers?: Record<string, ServeHandler> | null }
	> | null;
	Foreground?: Record<string, TailscaleServeConfig> | null;
};

type ServePlan = {
	host: string;
	url: string;
	target: string;
	alreadyServing: boolean;
	args: string[];
};

export function planServe(
	status: TailscaleStatus,
	serveConfig: TailscaleServeConfig,
	port: number,
	httpsPort = port,
): ServePlan {
	const fqdn = tailnetFqdn(status);
	const target = `http://127.0.0.1:${port}`;
	const served =
		serveConfig.Web?.[`${fqdn}:${httpsPort}`]?.Handlers?.["/"]?.Proxy;
	return {
		host: fqdn.split(".")[0],
		url: `https://${fqdn}:${httpsPort}`,
		target,
		alreadyServing: served?.replace(/\/$/, "") === target,
		args: ["serve", "--bg", `--https=${httpsPort}`, target],
	};
}
