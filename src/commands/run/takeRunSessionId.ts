/** The id of the run session this process was launched for, if any. Taken out of
 * the environment so the server and anything it starts cannot report as it. */
export function takeRunSessionId(): string | undefined {
	const id = process.env.ASSIST_RUN_SESSION_ID;
	delete process.env.ASSIST_RUN_SESSION_ID;
	return id;
}
