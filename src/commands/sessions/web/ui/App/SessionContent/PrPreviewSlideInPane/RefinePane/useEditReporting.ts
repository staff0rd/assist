import { type RefObject, useEffect, useRef, useState } from "react";
import { describeStoryEdits } from "./describeStoryEdits";
import type { RefineStoryDraft } from "./RefineStoryDraft";

type OnEdited = (story: RefineStoryDraft, changes: string[]) => void;
type Latest = { story: RefineStoryDraft; onEdited: OnEdited };

function flushEdits(
	start: RefObject<RefineStoryDraft | null>,
	latest: RefObject<Latest>,
): void {
	const before = start.current;
	start.current = null;
	if (!before) return;
	const { story, onEdited } = latest.current;
	const changes = describeStoryEdits(before, story);
	if (changes.length) onEdited(story, changes);
}

export function useEditReporting(
	story: RefineStoryDraft,
	onEdited: OnEdited,
	startEditing = false,
) {
	const [editing, setEditing] = useState(startEditing);
	const start = useRef<RefineStoryDraft | null>(startEditing ? story : null);
	const latest = useRef<Latest>({ story, onEdited });
	latest.current = { story, onEdited };
	useEffect(() => () => flushEdits(start, latest), []);

	return {
		editing,
		toggle: () => {
			if (editing) flushEdits(start, latest);
			else start.current = story;
			setEditing(!editing);
		},
	};
}
