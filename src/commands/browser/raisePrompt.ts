import { RAISE_PROMPT_PATH } from "../extension/browserLink/types";
import type { ShowPromptResult } from "../sessions/shared/ShowPromptResult";
import { postToPrompt } from "./postToPrompt";

export const raisePrompt = (
	server: string,
	id: string,
): Promise<ShowPromptResult> => postToPrompt(server, RAISE_PROMPT_PATH, { id });
