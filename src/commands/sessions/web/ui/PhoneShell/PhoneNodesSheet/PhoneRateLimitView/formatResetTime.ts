const resetTimeFormat = new Intl.DateTimeFormat(undefined, {
	weekday: "short",
	day: "numeric",
	month: "short",
	hour: "numeric",
	minute: "2-digit",
});

export function formatResetTime(epochSeconds: number): string {
	return resetTimeFormat.format(new Date(epochSeconds * 1000));
}
