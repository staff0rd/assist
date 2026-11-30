export function requireRefineSession(): string {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION === "1" && sessionId) return sessionId;
	console.error(
		"Error: assist github issue refine only runs in an assist session, where each story is reviewed in the preview pane before it is pushed. Nothing was written to GitHub.",
	);
	process.exit(1);
}
