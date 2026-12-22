import { describe, expect, it, vi } from "vitest";
import { openGrantWindow } from "./openGrantWindow";

const bounds = { left: 100, top: 50, width: 1481, height: 1000 };

async function opened(get?: () => Promise<object>) {
	const create = vi.fn().mockResolvedValue({ id: 99 });
	const api = { windows: { create, get } };
	expect(await openGrantWindow(api as never, "grant.html", 2)).toBe(99);
	return create.mock.calls[0][0];
}

describe("openGrantWindow", () => {
	it("opens in the middle of the page's window", async () => {
		expect(await opened(async () => bounds)).toMatchObject({
			left: 601,
			top: 350,
		});
	});

	it.each([
		["is minimised", async () => ({ ...bounds, state: "minimized" })],
		["is gone", () => Promise.reject(new Error("no window"))],
		["cannot be looked up", undefined],
	])("lets Firefox place it when the page's window %s", async (_name, get) => {
		expect(await opened(get)).not.toHaveProperty("left");
	});
});
