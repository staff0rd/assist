import { useEffect, useState } from "react";
import { reportCaughtError } from "./clientFailures/reportCaughtError";
import { fetchHarnessCapabilities } from "./fetchHarnessCapabilities";
import {
	type HarnessCapabilities,
	noHarnessCapabilities,
} from "./parseHarnessCapabilities";

type Loaded = {
	capabilities: HarnessCapabilities;
	answer?: { node: string | undefined };
};

/** `answered` is false while `capabilities` are defaults or still another node's. */
export function useHarnessAnswer(node?: string): {
	capabilities: HarnessCapabilities;
	answered: boolean;
} {
	const [loaded, setLoaded] = useState<Loaded>({
		capabilities: noHarnessCapabilities,
	});

	useEffect(() => {
		let cancelled = false;
		void (async () => {
			try {
				const capabilities = await fetchHarnessCapabilities(node);
				if (!cancelled) setLoaded({ capabilities, answer: { node } });
			} catch (error) {
				reportCaughtError(error, "harness capabilities");
				if (!cancelled) setLoaded({ capabilities: noHarnessCapabilities });
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [node]);

	const { capabilities, answer } = loaded;
	return { capabilities, answered: !!answer && answer.node === node };
}
