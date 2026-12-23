export type DrivenTurnStatus = "running" | "waiting";

export type TurnCacheUsage = {
	conversationId: string;
	cacheReadTokens: number;
	cacheCreationTokens: number;
};

export type DrivenTurnEvent =
	| { kind: "status"; status: DrivenTurnStatus }
	| { kind: "activity"; text: string }
	| { kind: "elapsed"; seconds: number }
	| { kind: "context"; tokens: number; usage?: TurnCacheUsage }
	| { kind: "background"; tasks: string[] }
	| { kind: "suggestion"; text: string | null }
	| { kind: "conversation"; id: string }
	| { kind: "model"; model: string };
