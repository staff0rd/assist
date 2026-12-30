import { daemonDeniedMessage } from "../daemon/daemonDeniedMessage";
import type { DoctorProbes } from "./DoctorProbes";
import { fetchPeerJson } from "./fetchPeerJson";
import { probePeerHello } from "./probePeerHello";
import { queryNodes } from "./queryNodes";
import { tailscaleStatus } from "./tailscaleStatus";

export async function buildDoctorProbes(): Promise<DoctorProbes> {
	const live = await queryNodes();
	const denied = live ? undefined : await daemonDeniedMessage();
	return {
		health: (url) => fetchPeerJson(url, "/api/health"),
		hello: probePeerHello,
		tailscale: tailscaleStatus,
		linkState: (name) => {
			if (denied) return { denied };
			if (!live) return "no-daemon";
			return live.links.find((l) => l.name === name) ?? "unknown-link";
		},
	};
}
