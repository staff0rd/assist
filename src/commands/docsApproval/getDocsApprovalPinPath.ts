import { join } from "node:path";
import { getRestrictedDir } from "../codeComment/getRestrictedDir";

export function getDocsApprovalPinPath(pin: string): string {
	return join(getRestrictedDir(), `docs-approval-pin-${pin}.json`);
}
