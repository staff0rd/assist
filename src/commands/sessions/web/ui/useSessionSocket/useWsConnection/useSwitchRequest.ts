import { useCallback, useState } from "react";

/** The session the daemon has asked this dashboard to show, until it is shown. */
export function useSwitchRequest() {
	const [switchRequest, setSwitchRequest] = useState<string | null>(null);
	const clearSwitchRequest = useCallback(() => setSwitchRequest(null), []);
	return { switchRequest, setSwitchRequest, clearSwitchRequest };
}
