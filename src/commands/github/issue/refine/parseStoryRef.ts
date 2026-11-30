const STORY_REF = /^([\w.-]+\/[\w.-]+)#(\d+)$/;

export function parseStoryRef(
	ref: string,
): { repo: string; number: number } | undefined {
	const match = STORY_REF.exec(ref.trim());
	if (!match) return undefined;
	return { repo: match[1] ?? "", number: Number(match[2]) };
}
