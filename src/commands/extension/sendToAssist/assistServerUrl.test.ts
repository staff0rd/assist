import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assistServerUrl } from "./assistServerUrl";

function stubStored(value: unknown) {
	vi.stubGlobal("browser", {
		storage: { local: { get: async () => ({ serverUrl: value }) } },
	});
}

function stubServers(ports: number[]) {
	const fetchMock = vi.fn(async (url: string) => {
		const { port, pathname } = new URL(url);
		if (!ports.includes(Number(port)) || pathname !== "/api/health")
			throw new TypeError("NetworkError");
		return Response.json({ nodeName: `node-${port}` });
	});
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

beforeEach(async () => {
	// why: forget the server found by an earlier test
	stubServers([]);
	await assistServerUrl();
});
afterEach(() => vi.unstubAllGlobals());

describe("assistServerUrl", () => {
	it("defaults to http://localhost:3100 when no server is stored or found", async () => {
		stubServers([]);
		expect(await assistServerUrl()).toBe("http://localhost:3100");
	});

	it("finds a web server running on another local port", async () => {
		stubStored(undefined);
		stubServers([3110, 3111]);
		expect(await assistServerUrl()).toBe("http://localhost:3110");
	});

	it("ignores a port that answers but is not an assist web server", async () => {
		stubStored(undefined);
		vi.stubGlobal(
			"fetch",
			vi.fn(async (url: string) => {
				const { port } = new URL(url);
				if (port === "3100") return new Response("<html></html>");
				if (port === "3111") return Response.json({ nodeName: "home-win" });
				throw new TypeError("NetworkError");
			}),
		);
		expect(await assistServerUrl()).toBe("http://localhost:3111");
	});

	it("sticks with the server it found last while it still answers", async () => {
		stubStored(undefined);
		stubServers([3111]);
		await assistServerUrl();
		stubServers([3110, 3111]);
		expect(await assistServerUrl()).toBe("http://localhost:3111");
	});

	it("reads the configured URL ahead of any running server", async () => {
		stubStored("http://localhost:3200/");
		const fetchMock = stubServers([3110]);
		expect(await assistServerUrl()).toBe("http://localhost:3200");
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it("ignores an invalid stored value", async () => {
		stubStored("not a url");
		stubServers([]);
		expect(await assistServerUrl()).toBe("http://localhost:3100");
	});
});
