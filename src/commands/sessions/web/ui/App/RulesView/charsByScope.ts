import type { AdvicePayload } from "../../../../../advise/AdvicePayload";

export function charsByScope(
	payload: AdvicePayload | undefined,
): Map<string, number> | undefined {
	return payload && new Map(payload.scopes.map(({ id, chars }) => [id, chars]));
}
