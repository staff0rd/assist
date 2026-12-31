import { useEffect, useState } from "react";
import type { CpuReading } from "../../../../../../shared/CpuReading";
import { apiFetch } from "../../../../apiFetch";
import { startSerialPolling } from "../../../../startSerialPolling";
import { withNode } from "../../../../withNode";

// why: well under the proxy's own timeout, so a hung peer's last reading is not left on screen
const TIMEOUT_MS = 5000;

type PolledCpu = CpuReading | "unavailable" | undefined;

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

/** Undefined until the first response arrives. */
export function usePolledCpu(node: string | undefined): PolledCpu {
	const [polled, setPolled] = useState<PolledCpu>();

	useEffect(() => {
		const polling = startSerialPolling(async (signal) => {
			const next = await fetchCpu(withNode("/api/cpu", node), signal);
			if (signal.aborted) return undefined;
			setPolled(next);
			return { failed: next === "unavailable" };
		});
		return polling.stop;
	}, [node]);

	return polled;
}
