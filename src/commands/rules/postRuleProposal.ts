import type { RuleChange } from "./types";

export async function postRuleProposal(
	server: string,
	cwd: string,
	change: RuleChange,
): Promise<string | undefined> {
	let response: Response;
	try {
		response = await fetch(new URL("/api/rules/changes", server), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ cwd, change }),
		});
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		return `Could not reach the assist web server at ${server} (${reason}); start it, or name another with --server`;
	}
	if (response.ok) return undefined;
	const body = (await response.json().catch(() => null)) as {
		error?: string;
	} | null;
	return (
		body?.error ??
		`The assist web server at ${server} answered ${response.status}`
	);
}
