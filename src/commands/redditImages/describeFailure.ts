import type { PageFailure } from "./pageFailure";
import { formatLocalTime } from "../../shared/formatLocalTime";

function describeTitle({ snapshot, hasTitle, title }: PageFailure): string {
	if (title.length > 0) return title.join(" / ");
	if (!snapshot || hasTitle === null) return "unknown";
	return hasTitle ? "not recognised, so redacted" : "missing";
}

function describeLabels({ snapshot }: PageFailure, labels: string[]): string {
	if (!snapshot) return "unknown";
	return labels.join(", ") || "none recognised";
}

export function describeFailure(
	f: PageFailure,
	label = "page failure",
): string {
	return [
		`${label}: ${formatLocalTime(f.at)} — ${f.reason}`,
		`URL: ${f.url ?? "unavailable"}, snapshot: ${f.snapshot ? "available" : "missing"}`,
		`title: ${describeTitle(f)}, wording: ${describeLabels(f, f.wording)}, controls: ${describeLabels(f, f.controls)}`,
		`account pool: ${f.pool}, login button: ${f.loginButton ?? "unknown"}, js_challenge: ${f.challengeMarker ?? "unknown"}, interaction: ${f.interaction}`,
		`next action: ${f.nextAction}`,
	].join("\n");
}
