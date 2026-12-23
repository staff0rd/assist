import type { BrowserTool } from "./BrowserTool";

export type StepAgentInput = {
	prompt: string;
	tools: BrowserTool[];
	cwd: string;
	abort: AbortController;
};

export type StepAgent = (input: StepAgentInput) => Promise<void>;
