import { randomBytes } from "node:crypto";

/* why: the leading "p" keeps a reference from reading as a backlog item id,
 * which is "a" followed by hex. */
export function newPreviewRef(taken: (string | undefined)[] = []): string {
	let ref: string;
	do ref = `p${randomBytes(2).toString("hex")}`;
	while (taken.includes(ref));
	return ref;
}
