/** "claude-opus-5-6" → "Opus 5.6"; an id of any other shape is shown as is. */
export function modelLabel(model: string): string {
	const match = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?![\d.])/.exec(model);
	if (!match) return model;
	const [, family, major, minor] = match;
	const version = minor ? `${major}.${minor}` : major;
	return `${family[0].toUpperCase()}${family.slice(1)} ${version}`;
}
