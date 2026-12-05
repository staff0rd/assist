export function tugCaption(pull: number, threshold: number) {
	if (pull >= threshold) return "Release to open";
	return pull > 0 ? "Keep pulling to open" : undefined;
}
