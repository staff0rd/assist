import { useEffect, useState } from "react";
import {
	onePasswordPaths,
	type OnePasswordOffer,
} from "../../../../../../shared/onePasswordPaths";
import { apiFetch } from "../../../../apiFetch";
import { reportCaughtError } from "../../../../clientFailures/reportCaughtError";
import { isNativeApp } from "../../../../isNativeApp";

/** Whether this computer's web server can fill from 1Password; undefined until known, and always in the iOS app. */
export function useOnePasswordOffer(): OnePasswordOffer | undefined {
	const [offer, setOffer] = useState<OnePasswordOffer>();
	useEffect(() => {
		if (isNativeApp) return;
		const gone = new AbortController();
		apiFetch(onePasswordPaths.offer, { signal: gone.signal })
			.then(async (response) => {
				if (response.ok) setOffer((await response.json()) as OnePasswordOffer);
			})
			.catch((error: unknown) => {
				if (!gone.signal.aborted)
					reportCaughtError(error, "checking for 1Password");
			});
		return () => gone.abort();
	}, []);
	return offer;
}
