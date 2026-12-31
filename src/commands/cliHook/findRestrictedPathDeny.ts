type HookDecision = {
	permissionDecision: "allow" | "deny";
	permissionDecisionReason: string;
};

const RESTRICTED_PATHS = [".assist/restricted"];

function escapedSegments(path: string): string[] {
	return path
		.split("/")
		.map((segment) => segment.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`));
}

function restrictedPathRegex(path: string): RegExp {
	const pattern = escapedSegments(path).join(String.raw`[/\\]`);
	return new RegExp(pattern);
}

function reachedByCdRegex(path: string): RegExp {
	const [parent, child] = escapedSegments(path);
	return new RegExp(
		String.raw`\b(?:cd|pushd|chdir|Set-Location)\s[^;&|\n]*${parent}[/\\]?["']?\s*[;&|\n][\s\S]*\b${child}\b`,
		"i",
	);
}

const RESTRICTED_PATH_RULES = RESTRICTED_PATHS.map((path) => ({
	path,
	regex: restrictedPathRegex(path),
	reachedByCd: reachedByCdRegex(path),
}));

export function findRestrictedPathDenyRaw(
	rawCommand: string,
): HookDecision | undefined {
	const rule = RESTRICTED_PATH_RULES.find(
		({ regex, reachedByCd }) =>
			regex.test(rawCommand) || reachedByCd.test(rawCommand),
	);
	if (!rule) return undefined;

	return {
		permissionDecision: "deny",
		permissionDecisionReason: `Do not read '~/${rule.path}'. The directory is off limits to every tool and command, and no settings allow entry, config rule or allowed read binary overrides that.`,
	};
}

export function findRestrictedPathDeny(
	parts: string[],
): HookDecision | undefined {
	for (const part of parts) {
		const decision = findRestrictedPathDenyRaw(part);
		if (decision) return decision;
	}
	return undefined;
}
