/** Splits a command given as one quoted string into the command and its args. */
export function splitCommand(
	command: string,
	args: string[],
): { command: string; args: string[] } {
	if (args.length > 0 || !command.includes(" ")) return { command, args };
	const [head, ...rest] = command.split(/\s+/);
	return { command: head, args: rest };
}
