export function storyKey(story: { repo: string; number: number }): string {
	return `${story.repo.toLowerCase()}#${story.number}`;
}
