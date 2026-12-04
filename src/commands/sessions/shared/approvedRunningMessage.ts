/* why: a deferred command's output only reaches the agent when it exits, so a
 * command that keeps working after its preview is approved prints this line;
 * the daemon relays it straight away and refuses a re-run until it exits. */
export const approvedRunningPrefix = "Approved and now running:";

export function approvedRunningMessage(work: string): string {
	return `${approvedRunningPrefix} ${work}. Don't re-run this command: its result arrives as a further message when it finishes.`;
}
