import type { MacWindow } from "./MacDesktop";

const ASSIST_COMMAND = /\/project-switch webview /;

const areaOf = ({ bounds }: MacWindow) => bounds.width * bounds.height;

/** The assist window. In another Space only its size sets it apart from the small unseen windows macOS gives its process. */
export function findAssistId(windows: MacWindow[]): number | undefined {
	const candidates = windows.filter(({ command = "" }) =>
		ASSIST_COMMAND.test(command),
	);
	const [largest] = [...candidates].sort((a, b) => areaOf(b) - areaOf(a));
	const reachable = candidates.find(
		({ onScreen, details }) => onScreen || details?.minimized,
	);
	return (reachable ?? largest)?.id;
}
