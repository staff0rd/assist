import { textHash } from "./textHash";

export function refinePaneKey(previewBody: string): string {
	return `assist:refine-pane:${textHash(previewBody)}`;
}
