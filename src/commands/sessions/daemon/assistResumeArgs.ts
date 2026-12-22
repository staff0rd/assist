import { acceptsResumeSession } from "../../../shared/acceptsResumeSession";

export function assistResumeArgs(session: {
	assistArgs: string[];
	resumeSessionId?: string;
}): string[] {
	const args = ["assist", ...session.assistArgs];
	if (!session.resumeSessionId || !acceptsResumeSession(session.assistArgs))
		return args;
	const separator = args.indexOf("--");
	const optionsEnd = separator === -1 ? args.length : separator;
	return [
		...args.slice(0, optionsEnd),
		"--resume-session",
		session.resumeSessionId,
		...args.slice(optionsEnd),
	];
}
