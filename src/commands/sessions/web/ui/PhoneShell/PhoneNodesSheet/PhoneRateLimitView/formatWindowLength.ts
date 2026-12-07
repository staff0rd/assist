export function formatWindowLength(seconds: number): string {
	const days = seconds / 86400;
	if (Number.isInteger(days)) return `${days} ${days === 1 ? "day" : "days"}`;
	const hours = Math.round(seconds / 3600);
	return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}
