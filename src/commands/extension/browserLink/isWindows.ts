import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function isWindows(api: Api): Promise<boolean> {
	const platform = api.runtime.getPlatformInfo?.();
	if (!platform) return false;
	return (await askFirefox(platform)).os === "win";
}
