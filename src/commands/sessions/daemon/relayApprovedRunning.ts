import { approvedRunningPrefix } from "../shared/approvedRunningMessage";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { deferredCommandLabel } from "./deferredCommandLabel";
import { deliverToSession } from "./deliverToSession";
import { isBrowserCommand } from "./isBrowserCommand";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";

export function relayApprovedRunning(
	m: DeferredDeliveryHost,
	id: string,
	command: PendingDeferredCommand,
	output: string,
): void {
	if (command.approved || isBrowserCommand(command)) return;
	const line = output
		.split("\n")
		.slice(0, -1)
		.find((l) => l.startsWith(approvedRunningPrefix));
	if (!line) return;
	command.approved = true;
	const name = deferredCommandLabel(command.argv);
	deliverToSession(
		m,
		id,
		`\`assist ${name}\` was approved and is still running:\n\n${line.trim()}`,
		`defer-command ${name}: session ${id} approved, still running`,
	);
}
