import { describe, expect, it, vi } from "vitest";
import type { TailscaleServeConfig } from "../../sessions/nodes/planServe";
import { ensureRunServe } from "./ensureRunServe";
import { ServeRefusalError } from "./ServeRefusalError";

const HOST = "pc.tail1234.ts.net";
const STATUS = {
	BackendState: "Running",
	CurrentTailnet: { MagicDNSSuffix: "tail1234.ts.net", MagicDNSEnabled: true },
	Self: { DNSName: `${HOST}.` },
};
const REQUEST = { port: 4174, tailscalePort: 4173, protocol: "http" } as const;
const OTHER = {
	TCP: { "4100": { HTTPS: true } },
	Web: {
		[`${HOST}:4100`]: { Handlers: { "/": { Proxy: "http://127.0.0.1:3100" } } },
	},
};

function served(
	handlers: Record<string, { Proxy?: string; Path?: string }>,
	tcp = { HTTP: true } as { HTTP?: boolean; HTTPS?: boolean },
): TailscaleServeConfig {
	return {
		TCP: { ...OTHER.TCP, "4173": tcp },
		Web: { ...OTHER.Web, [`${HOST}:4173`]: { Handlers: handlers } },
	};
}

const OURS = { "/": { Proxy: "http://127.0.0.1:4174" } };

function deps(config: TailscaleServeConfig = OTHER, overrides = {}) {
	return {
		status: async () => STATUS,
		serveStatus: vi.fn(async () => config),
		serve: vi.fn(async (_args: string[]) => {}),
		sleep: vi.fn(async () => {}),
		...overrides,
	};
}

async function refusal(config: TailscaleServeConfig) {
	const d = deps(config);
	const error = await ensureRunServe(REQUEST, d).catch(
		(error: unknown) => error,
	);
	expect(error).toBeInstanceOf(ServeRefusalError);
	expect(d.serve).not.toHaveBeenCalled();
	const { message, fix } = error as ServeRefusalError;
	return { message, fix };
}

describe("ensureRunServe", () => {
	it("adds only the missing entry, leaving the others", async () => {
		const d = deps();
		await expect(ensureRunServe(REQUEST, d)).resolves.toEqual({
			url: `http://${HOST}:4173`,
		});
		expect(d.serve.mock.calls).toEqual([
			[["serve", "--bg", "--http=4173", "http://127.0.0.1:4174"]],
		]);
	});

	it("reaches an https server through an insecure https target", async () => {
		const d = deps({});
		await expect(
			ensureRunServe({ ...REQUEST, protocol: "https" }, d),
		).resolves.toEqual({ url: `https://${HOST}:4173` });
		expect(d.serve).toHaveBeenCalledWith([
			"serve",
			"--bg",
			"--https=4173",
			"https+insecure://127.0.0.1:4174",
		]);
	});

	it.each([
		["background", served(OURS)],
		["foreground", { ...OTHER, Foreground: { session: served(OURS) } }],
		["localhost", served({ "/": { Proxy: "http://localhost:4174/" } })],
	])("reuses a matching %s entry without writing", async (_, config) => {
		const d = deps(config);
		await expect(ensureRunServe(REQUEST, d)).resolves.toEqual({
			url: `http://${HOST}:4173`,
		});
		expect(d.serve).not.toHaveBeenCalled();
	});

	it("refuses a port sent to another target", async () => {
		await expect(
			refusal(served({ "/": { Proxy: "http://127.0.0.1:3100" } })),
		).resolves.toEqual({
			message:
				"Tailscale Serve already sends port 4173 to http://127.0.0.1:3100, not port 4174.",
			fix: [
				"Choose another tailscale.port, or remove that entry:",
				"tailscale.exe serve --http=4173 off",
			],
		});
	});

	it("refuses the right target on the other protocol", async () => {
		const { message, fix } = await refusal(served(OURS, { HTTPS: true }));
		expect(message).toBe(
			"Tailscale Serve already sends port 4173 to http://127.0.0.1:4174 over HTTPS, not http://127.0.0.1:4174 over HTTP.",
		);
		expect(fix.at(-1)).toBe("tailscale.exe serve --https=4173 off");
	});

	it.each([
		[{ TCPForward: "127.0.0.1:5432" }, "tcp"],
		[
			{ TCPForward: "127.0.0.1:5432", TerminateTLS: HOST },
			"tls-terminated-tcp",
		],
	])("refuses a TCP forward %j", async (tcp, flag) => {
		const { message, fix } = await refusal({ TCP: { "4173": tcp } });
		expect(message).toContain("127.0.0.1:5432 over TCP");
		expect(fix.at(-1)).toBe(`tailscale.exe serve --${flag}=4173 off`);
	});

	it("removes only the other path when the root is already right", async () => {
		const { message, fix } = await refusal(
			served({ ...OURS, "/api": { Proxy: "http://127.0.0.1:9000" } }),
		);
		expect(message).toContain("http://127.0.0.1:9000 at /api");
		expect(fix.slice(1)).toEqual([
			"tailscale.exe serve --http=4173 --set-path=/api off",
		]);
	});

	it("refuses a port held by a foreground serve", async () => {
		const { fix } = await refusal({
			Foreground: { session: served({ "/": { Path: "C:\\site" } }) },
		});
		expect(fix).toEqual([expect.stringContaining("running in the foreground")]);
	});

	it.each([
		["Stopped", "Tailscale is Stopped"],
		["NeedsLogin", "Tailscale is NeedsLogin"],
	])("reports a %s Tailscale", async (BackendState, unavailable) => {
		const d = deps(OTHER, { status: async () => ({ BackendState }) });
		await expect(ensureRunServe(REQUEST, d)).resolves.toEqual({ unavailable });
		expect(d.serve).not.toHaveBeenCalled();
	});

	it("reports a missing Tailscale", async () => {
		const status = () =>
			Promise.reject(Object.assign(new Error("spawn"), { code: "ENOENT" }));
		await expect(
			ensureRunServe(REQUEST, deps(OTHER, { status })),
		).resolves.toEqual({
			unavailable: expect.stringMatching(/is not installed$/),
		});
	});

	it("never writes when the Serve config cannot be read", async () => {
		const d = deps(OTHER, {
			serveStatus: () => Promise.reject(new Error("no backend")),
		});
		await expect(ensureRunServe(REQUEST, d)).resolves.toEqual({
			unavailable: "no backend",
		});
		expect(d.serve).not.toHaveBeenCalled();
	});

	it("reports what the CLI printed once its retries run out", async () => {
		const serve = vi.fn(() =>
			Promise.reject(
				Object.assign(new Error("Command failed"), {
					stderr: "access denied\n",
				}),
			),
		);
		await expect(
			ensureRunServe(REQUEST, deps(OTHER, { serve })),
		).resolves.toEqual({ unavailable: "access denied" });
		expect(serve).toHaveBeenCalledTimes(5);
	});

	it("does not retry a write that timed out", async () => {
		const serve = vi.fn(() =>
			Promise.reject(Object.assign(new Error("timeout"), { killed: true })),
		);
		await ensureRunServe(REQUEST, deps(OTHER, { serve }));
		expect(serve).toHaveBeenCalledTimes(1);
	});

	it("refuses an entry that appeared between retries", async () => {
		const serve = vi.fn(() => Promise.reject(new Error("etag mismatch")));
		const serveStatus = vi
			.fn()
			.mockResolvedValueOnce(OTHER)
			.mockResolvedValueOnce(
				served({ "/": { Proxy: "http://127.0.0.1:3100" } }),
			);
		await expect(
			ensureRunServe(REQUEST, deps(OTHER, { serve, serveStatus })),
		).rejects.toBeInstanceOf(ServeRefusalError);
		expect(serve).toHaveBeenCalledTimes(1);
	});
});
