import type { browserApi } from "../browserLink/browserApi";
import { withinMs } from "../browserLink/withinMs";
import { centredOver } from "./centredOver";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const OPEN_TIMEOUT_MS = 5_000;

const SIZE = { width: 480, height: 400 };

export async function openGrantWindow(
	api: Api,
	page: string,
	overWindowId: number | undefined,
): Promise<number | undefined> {
	const position = await centredOver(api, overWindowId, SIZE);
	const opening = api.windows?.create({
		url: page,
		type: "popup",
		...SIZE,
		...position,
	});
	if (!opening) return undefined;
	try {
		return (await withinMs(opening, OPEN_TIMEOUT_MS)).id;
	} catch {
		// why: a window that opens after we gave up answers nobody
		void opening
			.then(({ id }) => (id === undefined ? id : api.windows?.remove(id)))
			.catch(() => undefined);
		return undefined;
	}
}
