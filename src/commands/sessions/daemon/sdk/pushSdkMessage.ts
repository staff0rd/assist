import { daemonLog } from "../daemonLog";
import { quoteForLog } from "./createSdkMessageQueue";
import type { SdkSessionControl } from "./createSdkSessionProcess";

export function pushSdkMessage(
	label: string,
	control: SdkSessionControl,
	push: (text: string) => void,
	text: string,
): void {
	daemonLog(`${label} sdk message sent: ${quoteForLog(text)}`);
	const message = control.prefix(text);
	push(message);
	control.emit({ kind: "pending", texts: [message] });
}
