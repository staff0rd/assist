import type { Session } from "./types";

/* why: one command can preview several things in turn (each part of a Slack
 * thread), and a review reopened from the dashboard sends no title up front, so
 * the command takes the title of the preview it opened last. */
export function nameDeferredPreview(
	session: Session,
	ref: unknown,
	title: string,
): void {
	if (typeof ref !== "string") return;
	const command = session.deferredCommands?.find((c) => c.ref === ref);
	if (command) command.title = title;
}
