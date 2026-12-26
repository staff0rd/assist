function escapeXml(text: string): string {
	return text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;");
}

/** A JSON value as a property list XML fragment, the form `defaults write` takes for nested values. */
export function plistValue(value: unknown): string {
	if (typeof value === "string") return `<string>${escapeXml(value)}</string>`;
	if (typeof value === "boolean") return value ? "<true/>" : "<false/>";
	if (typeof value === "number")
		return Number.isInteger(value)
			? `<integer>${value}</integer>`
			: `<real>${value}</real>`;
	if (Array.isArray(value))
		return `<array>${value.map(plistValue).join("")}</array>`;
	if (value && typeof value === "object")
		return `<dict>${Object.entries(value)
			.map(([key, entry]) => `<key>${escapeXml(key)}</key>${plistValue(entry)}`)
			.join("")}</dict>`;
	throw new Error(`cannot write ${String(value)} as a property list value`);
}
