import type { AssistConfig, SharedRule } from "../../shared/types";

export type AdviceContext = {
	config: AssistConfig;
	rootDir: string;
	sharedRules: SharedRule[];
	assistSession: boolean;
	previewAnswerWait: boolean;
	deferredPreview: boolean;
	sdkSession: boolean;
};
