import { relayError } from "./relayError";

/** Says that the browser went away before the user answered, when that is what happened. */
export function lostWhileAsking(error: Error, wants?: string): Error {
	if (wants === undefined || (error as { status?: number }).status !== 502)
		return error;
	return relayError(
		`Firefox closed or lost its connection to assist before the user answered the request to let assist ${wants}, so the request closed`,
		502,
	);
}
