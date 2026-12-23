export function criteriaReference(numbers: string[]): string {
	if (numbers.length === 1) return `acceptance criterion ${numbers[0]}`;
	const last = numbers.at(-1);
	return `acceptance criteria ${numbers.slice(0, -1).join(", ")} and ${last}`;
}
