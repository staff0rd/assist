import { tileDesktop } from "./tileDesktop";
import type { TrackedWindow, WindowTilerParts } from "./types";

export async function tileIfOneClosed(
	parts: WindowTilerParts,
): Promise<boolean> {
	const windows = parts.tracked.load();
	if (!windows.length) return true;
	const desktop = await parts.readDesktop();
	const isOpen = ({ hwnd, pid }: TrackedWindow) =>
		desktop.windowsFrontToBack.some((w) => w.hwnd === hwnd && w.pid === pid);
	const someWaitToGoBack = !windows.some(({ agent }) => agent);
	const allAreOpen = windows.filter(({ assist }) => !assist).every(isOpen);
	if (allAreOpen && !someWaitToGoBack) return false;
	await tileDesktop(desktop, parts);
	return true;
}
