/** Why a program could not be run, from what it printed where it printed anything, in place of the whole command line that Node reports. */
export function launchFailure(error: unknown): string {
	const { killed, code, stderr, message } = error as Error & {
		killed?: boolean;
		code?: number | string;
		stderr?: string;
	};
	if (killed) return "it took too long and was stopped";
	// why: PowerShell follows its message with where in the script it failed
	const printed = stderr
		?.split(/\r?\nAt line:/)[0]
		.replace(/\s+/g, " ")
		.trim();
	if (printed) return printed;
	return typeof code === "number" ? `exit code ${code}` : message;
}
