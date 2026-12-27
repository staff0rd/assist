import type { RelayResult } from "./readRelayResponse";

/** The result when the web server went away while the user was asked to let assist do `wants`; undefined for any other failure. */
export function serverStopped(
	error: Error,
	wants: string | undefined,
	resumed: boolean,
): RelayResult | undefined {
	if (error.name === "TimeoutError" || (wants === undefined && !resumed))
		return undefined;
	const during =
		wants === undefined
			? "while the user was being asked"
			: `before the user answered the request to let assist ${wants}`;
	return {
		status: 502,
		body: {
			error: `the assist web server stopped ${during}, so the request closed`,
		},
	};
}
