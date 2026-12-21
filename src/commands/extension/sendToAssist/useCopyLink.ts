import { useState } from "react";

export type CopyLink = () => Promise<boolean>;

export function useCopyLink(
	copyLink: CopyLink | undefined,
	dismiss: (restoreFocus: boolean) => void,
) {
	const [copying, setCopying] = useState(false);
	const copy = copyLink
		? async () => {
				if (copying) return;
				setCopying(true);
				if (await copyLink()) dismiss(false);
				else setCopying(false);
			}
		: undefined;
	return { copy, copying };
}
