import { handleCloseOwnPreviews } from "./handleCloseOwnPreviews";
import { handleClosePreviews } from "./handleClosePreviews";
import { handleDeferCommand } from "./handleDeferCommand";
import { handleRefineUpdate } from "./handleRefineUpdate";
import { handleReopenHighLevelReview } from "./handleReopenHighLevelReview";
import { type Handler, routed } from "./routed";

export const previewHandlers: Record<string, Handler> = {
	"pr-preview": (client, m, d) => m.prPreview.set(client, d),
	"defer-command": handleDeferCommand,
	"reopen-high-level-review": handleReopenHighLevelReview,
	"close-previews": handleClosePreviews,
	"close-own-previews": handleCloseOwnPreviews,
	"refine-update": handleRefineUpdate,
	"pr-decision": routed((_client, m, d) => m.prPreview.decide(d)),
	"new-session-settings": routed((_client, m, d) =>
		m.prPreview.chooseSettings(d),
	),
};
