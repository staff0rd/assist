import { askFirefox } from "../browserLink/askFirefox";
import type { browserApi } from "../browserLink/browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Size = { width: number; height: number };

/** Where a window of this size sits in the middle of another; undefined leaves it to Firefox. */
export async function centredOver(
	api: Api,
	windowId: number | undefined,
	{ width, height }: Size,
): Promise<{ left: number; top: number } | undefined> {
	if (windowId === undefined || !api.windows?.get) return undefined;
	const over = await askFirefox(api.windows.get(windowId)).catch(
		() => undefined,
	);
	// why: Windows parks a minimised window far off screen
	if (!over || over.state === "minimized") return undefined;
	const { left, top, width: overWidth, height: overHeight } = over;
	if (
		left === undefined ||
		top === undefined ||
		overWidth === undefined ||
		overHeight === undefined
	)
		return undefined;
	return {
		left: Math.round(left + (overWidth - width) / 2),
		top: Math.round(top + (overHeight - height) / 2),
	};
}
