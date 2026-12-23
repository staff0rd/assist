import { clickableAt } from "./clickRef";
import type { RefMap } from "./createRefMap";
import { typeableAt } from "./typeIntoRef";
import type { AimRequest } from "./types";
import { enabledInput } from "./uploadFile";

export function actionTarget(refs: RefMap, { op, ref }: AimRequest): Element {
	if (op === "click") return clickableAt(refs, ref);
	return op === "type" ? typeableAt(refs, ref) : enabledInput(refs, ref);
}
