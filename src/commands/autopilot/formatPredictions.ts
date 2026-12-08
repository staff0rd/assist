import type { AutopilotStatus } from "../sessions/daemon/autopilot/AutopilotStatus";

/** The status lines for the last poll of autopilot.predictionsCommand. */
export function formatPredictions(
	predictions: AutopilotStatus["predictions"],
	time: (iso: string) => string,
): string[] {
	if (!predictions) return [];
	const { polledAt, statuses, error } = predictions;
	const entries = Object.entries(statuses);
	return [
		`  Predictions: ${predictions.command} · ${polledAt ? `polled ${time(polledAt)}` : "not polled yet"}`,
		...(error ? [`    Alert: ${time(error.at)} · ${error.reason}`] : []),
		...(entries.length
			? entries.map(([id, status]) => `    ${id}: ${status}`)
			: polledAt && !error
				? ["    none reported"]
				: []),
	];
}
