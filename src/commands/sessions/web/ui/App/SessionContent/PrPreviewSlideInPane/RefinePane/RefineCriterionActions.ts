export type RefineCriterionActions = {
	targets: { id: string; label: string }[];
	move: (index: number, toId: string | null) => void;
	add: (text: string) => void;
};
