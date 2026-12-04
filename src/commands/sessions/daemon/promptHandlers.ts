import { handleTypeKeys } from "./handleTypeKeys";
import { handleTypePrompt } from "./handleTypePrompt";
import { handleTypePromptToWriter } from "./handleTypePromptToWriter";
import type { Handler } from "./routed";
import { handleWrapUp } from "./wrapUp/handleWrapUp";

export const promptHandlers: Record<string, Handler> = {
	"type-prompt": handleTypePrompt,
	"type-keys": handleTypeKeys,
	"type-prompt-to-writer": handleTypePromptToWriter,
	"wrap-up": handleWrapUp,
};
