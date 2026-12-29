import type { ShownScreenshot } from "./showFailure";

export function describeScreenshot({ path, missing }: ShownScreenshot): string {
	return path ?? `none, because ${missing}`;
}
