export type ContextCategory = { id?: string; name: string; tokens: number };

export type ContextBreakdown = {
	totalTokens: number;
	windowTokens: number;
	percentage: number;
	model: string;
	compactsAt?: number;
	categories: ContextCategory[];
	deferredTokens: number;
};

export type ContextBreakdownReply =
	| { ok: true; breakdown: ContextBreakdown }
	| { ok: false; reason: "no-query" | "read-failed" };
