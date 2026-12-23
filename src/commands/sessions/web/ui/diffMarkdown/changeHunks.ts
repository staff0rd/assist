import { diffArrays } from "diff";

export type ChangeHunk = {
	changed: boolean;
	oldStart: number;
	oldEnd: number;
	newStart: number;
	newEnd: number;
};

export function changeHunks(oldKeys: string[], newKeys: string[]) {
	const hunks: ChangeHunk[] = [];
	for (const part of diffArrays(oldKeys, newKeys)) {
		const changed = part.added || part.removed;
		let hunk = hunks.at(-1);
		if (!hunk || !changed || !hunk.changed) {
			const oldStart = hunk?.oldEnd ?? 0;
			const newStart = hunk?.newEnd ?? 0;
			hunk = {
				changed,
				oldStart,
				oldEnd: oldStart,
				newStart,
				newEnd: newStart,
			};
			hunks.push(hunk);
		}
		if (!part.added) hunk.oldEnd += part.value.length;
		if (!part.removed) hunk.newEnd += part.value.length;
	}
	return hunks;
}
