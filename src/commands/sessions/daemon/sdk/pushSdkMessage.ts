import { daemonLog } from "../daemonLog";
import { withClosing } from "../withClosing";
import { quoteForLog } from "./createSdkMessageQueue";
import type { SdkSessionControl } from "./createSdkSessionProcess";

export function pushSdkMessage(
	label: string,
	control: SdkSessionControl,
	push: (text: string) => void,
	text: string,
	closing?: () => string,
): void {
	daemonLog(`${label} sdk message sent: ${quoteForLog(text)}`);
	const message = control.prefix(withClosing(text, closing));
	push(message);
	control.emit({ kind: "pending", texts: [message] });
}
