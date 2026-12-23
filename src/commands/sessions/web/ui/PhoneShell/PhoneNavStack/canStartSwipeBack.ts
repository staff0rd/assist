import type { SwipeBackSources } from "./swipeBackDriver";

function isModalOpen(): boolean {
	return [
		...document.querySelectorAll(".MuiModal-root:not(.MuiModal-hidden)"),
	].some((modal) => !modal.closest("[inert]"));
}

export function canStartSwipeBack({ state, target }: SwipeBackSources) {
	return (
		target.current !== null &&
		!state.transition &&
		!state.gesture &&
		!isModalOpen()
	);
}
