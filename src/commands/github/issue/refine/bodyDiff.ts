import { createTwoFilesPatch } from "diff";

export function bodyDiff(before: string, after: string): string {
	return createTwoFilesPatch("before", "after", before, after, "", "", {
		context: 3,
	})
		.split("\n")
		.filter((line) => !/^(=+|Index:|---|\+\+\+)/.test(line))
		.join("\n")
		.trim();
}
