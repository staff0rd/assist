import { useMemo } from "react";
import {
	setAutoAdvanceAction,
	setAutoApproveAction,
	setStarredAction,
	setYoloAction,
	wrapUpGroupAction,
} from "../../resumeSessionAction";

type SendFn = (msg: object) => boolean;

export function useSettingActions(send: SendFn) {
	return {
		setAutoApprove: useMemo(() => setAutoApproveAction(send), [send]),
		setAutoAdvance: useMemo(() => setAutoAdvanceAction(send), [send]),
		setYolo: useMemo(() => setYoloAction(send), [send]),
		setStarred: useMemo(() => setStarredAction(send), [send]),
		wrapUpGroup: useMemo(() => wrapUpGroupAction(send), [send]),
	};
}
