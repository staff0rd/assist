import { useEffect, useState } from "react";
import {
	type HarnessCapabilities,
	noHarnessCapabilities,
} from "./parseHarnessCapabilities";
import { reportCaughtError } from "./clientFailures/reportCaughtError";
import { fetchHarnessCapabilities } from "./fetchHarnessCapabilities";

export function useHarnessCapabilities(node?: string): HarnessCapabilities {
	const [capabilities, setCapabilities] = useState(noHarnessCapabilities);

	useEffect(() => {
		let cancelled = false;
		void (async () => {
			try {
				const loaded = await fetchHarnessCapabilities(node);
				if (!cancelled) setCapabilities(loaded);
			} catch (error) {
				reportCaughtError(error, "harness capabilities");
				if (!cancelled) setCapabilities(noHarnessCapabilities);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [node]);

	return capabilities;
}
