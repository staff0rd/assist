import { useEffect, useState } from "react";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { reportCaughtError } from "../../clientFailures/reportCaughtError";
import { fetchCwdJson } from "../../fetchCwdJson";
import { useApiNode } from "../../useApiNode";

export function useAdvicePayload(
	cwd: string,
	refresh: unknown,
): AdvicePayload | undefined {
	const [payload, setPayload] = useState<AdvicePayload>();
	const node = useApiNode();

	useEffect(() => {
		if (!cwd) return;
		let cancelled = false;
		fetchCwdJson<AdvicePayload>("/api/rules/payload", cwd, node)
			.then((next) => {
				if (!cancelled) setPayload(next);
			})
			.catch((error: unknown) => {
				if (cancelled) return;
				setPayload(undefined);
				reportCaughtError(error, "load session instructions payload");
			});
		return () => {
			cancelled = true;
		};
	}, [cwd, node, refresh]);

	return cwd ? payload : undefined;
}
