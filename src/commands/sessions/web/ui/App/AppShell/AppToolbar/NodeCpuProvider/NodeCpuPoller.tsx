import { useEffect } from "react";
import type { CpuReading } from "../../../../../../shared/CpuReading";
import { apiFetch } from "../../../../apiFetch";
import { startSerialPolling } from "../../../../startSerialPolling";
import { withNode } from "../../../../withNode";

// why: well under the proxy's own timeout, so a hung peer's last reading is not left on screen
const TIMEOUT_MS = 5000;

async function fetchCpu(
	path: string,
	signal: AbortSignal,
): Promise<CpuReading | "unavailable"> {
	try {
		const res = await apiFetch(path, {
			signal,
			timeoutMs: TIMEOUT_MS,
			capture: false,
		});
		return res.ok ? ((await res.json()) as CpuReading) : "unavailable";
	} catch {
		return "unavailable";
	}
}

/** Polls one node's CPU while mounted, and clears its reading on unmount. */
export function NodeCpuPoller({
	name,
	node,
	report,
}: {
	name: string;
	node: string | undefined;
	report: (
		name: string,
		reading: CpuReading | "unavailable" | undefined,
	) => void;
}) {
	useEffect(() => {
		const polling = startSerialPolling(async (signal) => {
			const next = await fetchCpu(withNode("/api/cpu", node), signal);
			if (signal.aborted) return undefined;
			report(name, next);
			return { failed: next === "unavailable" };
		});
		return () => {
			polling.stop();
			report(name, undefined);
		};
	}, [name, node, report]);

	return null;
}
