export function adviceRuleBullet({
	title,
	text,
}: {
	title: string;
	text: string;
}): string {
	return `- **${title}** — ${text}`;
}
