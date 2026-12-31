export function formatRecordedCost(costUsd: number | null): string {
	if (costUsd === null) return "—";
	if (costUsd > 0 && costUsd < 0.005) return "<$0.01";
	return `$${costUsd.toFixed(2)}`;
}
