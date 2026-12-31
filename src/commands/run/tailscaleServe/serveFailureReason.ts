import { describePeerError } from "../../sessions/nodes/fetchPeerJson";

/** The Tailscale CLI's own words when it printed any, such as the page that
 * turns Serve on for the tailnet. */
export function serveFailureReason(error: unknown): string {
	const { stdout, stderr } = error as { stdout?: string; stderr?: string };
	const printed = [stderr, stdout]
		.map((text) => text?.trim())
		.filter(Boolean)
		.join("\n");
	return printed || describePeerError(error);
}
