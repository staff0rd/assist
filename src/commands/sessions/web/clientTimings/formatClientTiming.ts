import type { ClientTiming } from "../../shared/ClientTiming";

export function formatClientTiming(timing: ClientTiming): string {
	if (timing.kind === "screen") {
		const key = timing.key ? ` [${timing.key}]` : "";
		return `client timing: screen ${timing.screen}${key} shown ${timing.doneMs}ms after mount, mounted at ${timing.at}`;
	}
	const headers =
		timing.headersMs === undefined ? "" : ` headers=${timing.headersMs}ms`;
	const status = timing.status === undefined ? "" : ` HTTP ${timing.status}`;
	const error = timing.error ? ` (${timing.error})` : "";
	return `client timing: rid=${timing.rid} ${timing.method} ${timing.path} start=${timing.at}${headers} done=${timing.doneMs}ms ${timing.outcome}${status}${error}`;
}
