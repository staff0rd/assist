import type { AgentLink } from "../agentLinkFor";

// why: a Firefox that has just started installs the packed build itself a few seconds after it connects
const SETTLE_MS = 45_000;

// why: an agent's commands come one after another, and a restart between two would lose what the page holds
const QUIET_MS = 10_000;

/** What a restart of the agent profile waits for, worded to follow "once"; undefined when it can go ahead. */
export function updateBlocker(
	link: AgentLink,
	now: number,
): string | undefined {
	if (link.openRequest) return link.openRequest;
	if (now - link.connectedAt < SETTLE_MS)
		return `it has been connected for ${SETTLE_MS / 1000}s`;
	if (now - (link.commandEndedAt ?? 0) < QUIET_MS)
		return `no browser command has run for ${QUIET_MS / 1000}s`;
	return undefined;
}
