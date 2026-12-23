import { actionTarget } from "./actionTarget";
import type { RefMap } from "./createRefMap";
import { scrollToMiddle } from "./scrollToMiddle";
import { settledOrigin } from "./settledOrigin";
import type { Aim, AimRequest } from "./types";
import { visibleTarget } from "./visibleTarget";

export async function aimAtRef(
	refs: RefMap,
	request: AimRequest,
): Promise<Aim | undefined> {
	const element = actionTarget(refs, request);
	if (document.hidden) return undefined;
	scrollToMiddle(element);
	if (!visibleTarget(element)) return undefined;
	const origin = await settledOrigin(element.ownerDocument.defaultView);
	const target = visibleTarget(element);
	return origin && target
		? { origin, target, gesture: request.op === "click" ? "click" : "outline" }
		: undefined;
}
