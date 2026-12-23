import { loadConfigFrom } from "../../../../../shared/loadConfigFrom";
import { daemonLog } from "../../daemonLog";

function chromeEnabled(cwd: string, label: string): boolean {
	try {
		return loadConfigFrom(cwd).harness.claudeSdkChrome ?? false;
	} catch (error) {
		daemonLog(
			`${label} claude-sdk: config unreadable for cwd=${cwd}: ${error}`,
		);
		return false;
	}
}

export function claudeSdkExtraArgs(
	cwd: string,
	label: string,
): Record<string, string | null> {
	const chrome = chromeEnabled(cwd, label);
	daemonLog(
		`${label} claude-sdk: Claude in Chrome ${chrome ? "on (--chrome)" : "off (--no-chrome)"}`,
	);
	return chrome ? { chrome: null } : { "no-chrome": null };
}
