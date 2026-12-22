export type AdviceSection = {
	title: string;
	source: "shipped" | "rules" | "shared";
	scope: string;
	text: string;
};
