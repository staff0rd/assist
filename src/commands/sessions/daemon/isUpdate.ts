import type { PersistedSession } from "./persistedSessionSchema";

export function isUpdate(
	persisted: Pick<PersistedSession, "commandType" | "assistArgs">,
): boolean {
	return (
		persisted.commandType === "assist" && persisted.assistArgs?.[0] === "update"
	);
}
