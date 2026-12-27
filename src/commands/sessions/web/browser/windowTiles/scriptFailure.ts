const MAX_REASON_LENGTH = 200;

type Failure = { killed?: boolean; code?: unknown; stderr?: string };

/** Why a script failed. Node's own message is not used, as it repeats the whole script. */
export function scriptFailure(
	command: string,
	error: unknown,
	timeoutMs: number,
): string {
	const { killed, code, stderr = "" } = error as Failure;
	if (killed) return `${command} gave no answer within ${timeoutMs / 1000}s`;
	const lastLine = stderr.trim().split(/\r?\n/).at(-1);
	const reason = lastLine || `failed with ${code ?? "no exit code"}`;
	return `${command}: ${reason.slice(0, MAX_REASON_LENGTH)}`;
}
