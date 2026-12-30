import { autopilotDecides } from "./autopilotDecides";
import type { Session } from "./createSession";

export function inheritAutopilot(
	d: Record<string, unknown>,
	lookup: (id: string) => Session | undefined,
): void {
	const parentId = d.autopilotFrom;
	if (typeof parentId !== "string") return;
	delete d.autopilotFrom;
	const parent = lookup(parentId);
	if (!parent?.autopilot) return;
	d.autopilot = parent.autopilot;
	// why: yolo chosen for the new session itself is the user's newer decision
	if (autopilotDecides(parent) || d.yolo === true) return;
	d.yolo = false;
}
