export function isWebPreviewSession(): boolean {
	return (
		process.env.ASSIST_SESSION === "1" && Boolean(process.env.ASSIST_SESSION_ID)
	);
}
