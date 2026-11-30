export type RefineThreadEntry = {
	from: "you" | "agent";
	kind: "note" | "reply" | "revised";
	text: string;
};
