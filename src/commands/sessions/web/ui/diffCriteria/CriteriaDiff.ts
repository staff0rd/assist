export type CriterionChange = {
	kind: "added" | "changed";
	/** Position among the criteria changes, as shown. */
	order: number;
	/** The old text of a reworded criterion. */
	was?: string;
	/** The old number of a moved criterion. */
	from?: string;
};

export type RemovedCriterion = {
	old: number;
	text: string;
	number: string;
	depth: number;
	/** The current criterion it is shown ahead of. */
	at: number;
	order: number;
};

export type CriteriaDiff = {
	changes: Map<number, CriterionChange>;
	removed: RemovedCriterion[];
	count: number;
};
