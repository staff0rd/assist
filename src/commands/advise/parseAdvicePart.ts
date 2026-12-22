import { InvalidArgumentError } from "commander";

export function parseAdvicePart(value: string): number {
	const part = Number(value);
	if (!Number.isInteger(part) || part < 1)
		throw new InvalidArgumentError("Expected a whole number from 1.");
	return part;
}
