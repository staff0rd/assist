import { describe, expect, it } from "vitest";
import { extensionUpdateStatus } from "./extensionUpdateStatus";

const build = { version: "0.985.0.2" };
const link = "/extension/assist-extension.xpi?v=0.985.0.2";

describe("extensionUpdateStatus", () => {
	it("links to the served local build when it is newer than the connected extension", () => {
		expect(extensionUpdateStatus("0.985.0.1", build)).toEqual({
			connected: "0.985.0.1",
			latest: "0.985.0.2",
			installLink: link,
			behind: true,
		});
	});

	it("is not behind at or past the local build, or when not connected", () => {
		expect(extensionUpdateStatus("0.985.0.2", build).behind).toBe(false);
		expect(extensionUpdateStatus("0.986.0", build).behind).toBe(false);
		const disconnected = extensionUpdateStatus(undefined, build);
		expect(disconnected.behind).toBe(false);
		expect(disconnected.installLink).toBe(link);
	});

	it("has no latest or install link without a local build", () => {
		const status = extensionUpdateStatus("0.985.0.1", undefined);
		expect(status.latest).toBeUndefined();
		expect(status.installLink).toBeUndefined();
		expect(status.behind).toBe(false);
	});
});
