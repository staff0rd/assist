const ZONE_LOCALES = ["en-US", "en-AU", "en-GB", "en-NZ", "en-CA", "en-IN"];

function zoneAbbreviation(date: Date, timeZone: string): string {
	let fallback = "";
	for (const locale of ZONE_LOCALES) {
		const name = new Intl.DateTimeFormat(locale, {
			timeZone,
			timeZoneName: "short",
		})
			.formatToParts(date)
			.find((part) => part.type === "timeZoneName")?.value;
		if (!name) continue;
		if (!/^GMT[+-]/.test(name)) return name;
		fallback ||= name;
	}
	return fallback;
}

/** A time in the host's time zone with its abbreviation, e.g. `Wed 2 Dec 11:30 AEDT`. */
export function formatLocalTime(
	time: string | number | Date,
	timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
): string {
	const date = new Date(time);
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat("en-GB", {
			timeZone,
			weekday: "short",
			day: "numeric",
			month: "short",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23",
		})
			.formatToParts(date)
			.map((part) => [part.type, part.value]),
	);
	return `${parts.weekday} ${parts.day} ${parts.month} ${parts.hour}:${parts.minute} ${zoneAbbreviation(date, timeZone)}`;
}
