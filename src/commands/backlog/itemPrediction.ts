type TypedComment = { type: string; text: string };

type ItemPrediction = {
	label: "Prediction" | "No prediction";
	text: string;
};

export function itemPrediction(
	comments: readonly TypedComment[] | undefined,
): ItemPrediction | undefined {
	const latest = (comments ?? [])
		.filter((c) => c.type === "prediction" || c.type === "no-prediction")
		.at(-1);
	if (!latest) return undefined;
	return {
		label: latest.type === "prediction" ? "Prediction" : "No prediction",
		text: latest.text,
	};
}
