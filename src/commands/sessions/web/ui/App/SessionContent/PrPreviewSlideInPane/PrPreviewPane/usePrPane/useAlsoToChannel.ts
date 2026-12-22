import { useState } from "react";
import type { PrPaneOptions } from "../PrPaneOptions";

export function useAlsoToChannel({
	alsoToChannel: requested,
	onDecision,
}: Pick<PrPaneOptions, "alsoToChannel" | "onDecision">) {
	const [alsoToChannel, setAlsoToChannel] = useState(requested);

	const decideWithChannel: PrPaneOptions["onDecision"] = (decision, details) =>
		onDecision(
			decision,
			alsoToChannel === undefined ? details : { ...details, alsoToChannel },
		);

	return { alsoToChannel, setAlsoToChannel, decideWithChannel };
}
