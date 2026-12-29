export function yoloCompletionRuleLines(): string[] {
	return [
		"- Once every acceptance criterion passes and /commit has run, run the completion steps straight away. Do not ask the user to confirm completion and do not wait for them.",
		"- If a criterion cannot be made to pass, do not run the completion steps: report what fails and wait for the user's explicit instruction, as you would outside yolo mode.",
	];
}
