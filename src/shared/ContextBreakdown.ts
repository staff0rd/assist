export type ContextItem = {
	name: string;
	tokens: number;
	source?: string;
	path?: string;
};

export type ContextItemGroup = { title?: string; items: ContextItem[] };

export type ContextCategory = {
	id?: string;
	name: string;
	tokens: number;
	/** Absent when the harness reports no detail for the category. */
	groups?: ContextItemGroup[];
};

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
