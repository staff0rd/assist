import type { KeyboardEvent } from "react";

export type CopyWhenEmpty = string | (() => void | Promise<void>);

function isCopyShortcut(event: KeyboardEvent): boolean {
	return (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c";
}

export function copyWhenEmptyKeyDown(
	copy: CopyWhenEmpty | undefined,
	isEmpty: boolean,
	next: (event: KeyboardEvent) => void,
) {
	return (event: KeyboardEvent) => {
		if (copy && isEmpty && isCopyShortcut(event)) {
			event.preventDefault();
			if (typeof copy === "function") void copy();
			else void navigator.clipboard?.writeText(copy);
			return;
		}
		next(event);
	};
}
