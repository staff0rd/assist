import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Firefox's name for the operating system: `win`, `mac`, `linux` and so on. */
export async function platformOs(api: Api): Promise<string | undefined> {
	const platform = api.runtime.getPlatformInfo?.();
	return platform && (await askFirefox(platform)).os;
}
