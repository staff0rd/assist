import { discoverAssistServer } from "./discoverAssistServer";
import { storedServerUrl } from "./storedServerUrl";

const DEFAULT_ASSIST_SERVER = "http://localhost:3100";

/** The server URL saved in the extension options, else an assist web server found running on this computer, else the default. */
export async function assistServerUrl(): Promise<string> {
	return (
		(await storedServerUrl()) ??
		(await discoverAssistServer()) ??
		DEFAULT_ASSIST_SERVER
	);
}
