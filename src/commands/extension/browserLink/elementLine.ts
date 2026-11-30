import { accessibleName } from "./accessibleName";
import type { RefMap } from "./createRefMap";
import { elementStates } from "./elementStates";

export function elementLine(
	refs: RefMap,
	element: Element,
	role: string,
): string {
	const name = accessibleName(element, role);
	return [
		role,
		...(name ? [JSON.stringify(name)] : []),
		`[${refs.refFor(element)}]`,
		...elementStates(element, role),
	].join(" ");
}
