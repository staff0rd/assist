import { useEffect, useState } from "react";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { reportCaughtError } from "../../clientFailures/reportCaughtError";
import { fetchCwdJson } from "../../fetchCwdJson";
import { useApiNode } from "../../useApiNode";

export function useAdvicePayload(
	cwd: string,
	refresh: unknown,
): AdvicePayload | undefined {
	const [loaded, setLoaded] = useState<{
		repo: string;
		payload: AdvicePayload;
	}>();
	const node = useApiNode();
	const repo = JSON.stringify([node, cwd]);

	useEffect(() => {
		if (!cwd) return;
		let cancelled = false;
		fetchCwdJson<AdvicePayload>("/api/rules/payload", cwd, node)
			.then((payload) => {
				if (!cancelled) setLoaded({ repo, payload });
			})
			.catch((error: unknown) => {
				if (cancelled) return;
				setLoaded(undefined);
				reportCaughtError(error, "load session instructions payload");
			});
		return () => {
			cancelled = true;
		};
	}, [cwd, node, repo, refresh]);

	return cwd && loaded?.repo === repo ? loaded.payload : undefined;
}
