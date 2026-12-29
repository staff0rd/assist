import { formatLocalTime } from "../../shared/formatLocalTime";
import { describeScreenshot } from "./describeScreenshot";
import type { ShownFailure } from "./showFailure";

function describeTitle({ snapshot, hasTitle, title }: ShownFailure): string {
	if (title.length > 0) return title.join(" / ");
	if (!snapshot || hasTitle === null) return "unknown";
	return hasTitle ? "not recognised, so redacted" : "missing";
}

function describeLabels({ snapshot }: ShownFailure, labels: string[]): string {
	if (!snapshot) return "unknown";
	return labels.join(", ") || "none recognised";
}

export function describeFailure(
	f: ShownFailure,
	label = "page failure",
): string {
	return [
		`${label}: ${formatLocalTime(f.at)} — ${f.reason}`,
		`URL: ${f.url ?? "unavailable"}, snapshot: ${f.snapshot ? "available" : "missing"}`,
		`title: ${describeTitle(f)}, wording: ${describeLabels(f, f.wording)}, controls: ${describeLabels(f, f.controls)}`,
		`account pool: ${f.pool}, login button: ${f.loginButton ?? "unknown"}, js_challenge: ${f.challengeMarker ?? "unknown"}, interaction: ${f.interaction}`,
		`screenshot: ${describeScreenshot(f.screenshot)}`,
		`next action: ${f.nextAction}`,
	].join("\n");
}
