import type { AutopilotHeldMember } from "./AutopilotDeps";

export function heldSessionLabel(member: AutopilotHeldMember): string {
	return member.root ? "the autopilot session" : "its session";
}
