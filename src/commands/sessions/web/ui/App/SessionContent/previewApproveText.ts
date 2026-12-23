import type { PrPreview } from "../../../../shared/SessionInfoBase";

export function previewApproveText({ kind }: Pick<PrPreview, "kind">): string {
	return kind === "new-session" ? "Start session" : "Approve";
}
