const REF_PATTERN = /^ref_(?:[a-z0-9]+_)?\d+$/;

export function isElementRef(value: unknown): value is string {
	return typeof value === "string" && REF_PATTERN.test(value);
}
