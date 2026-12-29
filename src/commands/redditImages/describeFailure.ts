import type { PageFailure } from "./pageFailure";
import { formatLocalTime } from "../../shared/formatLocalTime";

export function describeFailure(f: PageFailure): string {
	return [
		`latest page failure: ${formatLocalTime(f.at)} — ${f.reason}`,
		`URL: ${f.url ?? "unavailable"}, snapshot: ${f.snapshot ? "available" : "missing"}`,
		`title: ${f.title.join(" / ") || "missing or redacted"}, wording: ${f.wording.join(", ") || "none recognised"}, controls: ${f.controls.join(", ") || "none recognised"}`,
		`account pool: ${f.pool}, login button: ${f.loginButton ?? "unknown"}, js_challenge: ${f.challengeMarker ?? "unknown"}, interaction: ${f.interaction}`,
		f.nextAction,
	].join("\n");
}
