import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { raisePrompt } from "./raisePrompt";

describe("raisePrompt", () => {
	let server: Server | undefined;
	afterEach(() => void server?.close());

	async function serve(status: number, answer: object) {
		const asked: { url?: string; body: string }[] = [];
		server = createServer(async (req, res) => {
			let body = "";
			for await (const chunk of req) body += chunk;
			asked.push({ url: req.url, body });
			res.writeHead(status, { "Content-Type": "application/json" });
			res.end(JSON.stringify(answer));
		});
		await new Promise<void>((done) => server?.listen(0, "127.0.0.1", done));
		const { port } = server.address() as AddressInfo;
		return { asked, url: `http://127.0.0.1:${port}` };
	}

	it("asks the web server to raise the request's prompt", async () => {
		const { asked, url } = await serve(200, { ok: true });
		await expect(raisePrompt(url, "r1")).resolves.toEqual({ ok: true });
		expect(asked).toEqual([{ url: "/api/browser/raise", body: '{"id":"r1"}' }]);
	});

	it.each([
		[{ error: "no luck" }, "no luck"],
		[{}, "the web server returned 502"],
	])("passes on why %j failed", async (answer, reason) => {
		const { url } = await serve(502, answer);
		await expect(raisePrompt(url, "r1")).resolves.toEqual({
			ok: false,
			reason,
		});
	});

	it("fails when the web server is gone", async () => {
		const { url } = await serve(200, {});
		await new Promise((done) => server?.close(done));
		await expect(raisePrompt(url, "r1")).resolves.toMatchObject({ ok: false });
	});
});
