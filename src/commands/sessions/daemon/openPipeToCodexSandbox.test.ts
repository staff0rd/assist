import {
	mkdirSync,
	mkdtempSync,
	rmSync,
	watchFile,
	writeFileSync,
} from "node:fs";
import type * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runWindowScript } from "../web/browser/windowTiles/runWindowScript";
import { openPipeToCodexSandbox } from "./openPipeToCodexSandbox";

const codex = vi.hoisted(() => ({ homeDir: "" }));

vi.mock("node:fs", async (importOriginal) => ({
	...(await importOriginal<typeof fs>()),
	watchFile: vi.fn(),
}));
vi.mock("../../../shared/harnesses", () => ({ harnesses: { codex } }));
vi.mock("../web/browser/windowTiles/runWindowScript", () => ({
	runWindowScript: vi.fn(),
}));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./daemonPaths", () => ({
	daemonPaths: { socket: String.raw`\\.\pipe\assist-test` },
}));

const READONLY = "S-1-5-21-1-2-3-4";
const ROOT = "S-1-5-21-5-6-7-8";
const realPlatform = process.platform;
const runMock = vi.mocked(runWindowScript);

function asPlatform(value: NodeJS.Platform): void {
	Object.defineProperty(process, "platform", { value, configurable: true });
}

function writeSids(sids: object): void {
	writeFileSync(join(codex.homeDir, "cap_sid"), JSON.stringify(sids));
}

async function fileChanged(): Promise<void> {
	const listener = vi.mocked(watchFile).mock.calls[0].at(-1) as () => void;
	listener();
	await settle();
}

const settle = () => new Promise((resolve) => setImmediate(resolve));

describe("openPipeToCodexSandbox", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		runMock.mockResolvedValue("");
		asPlatform("win32");
		codex.homeDir = mkdtempSync(join(tmpdir(), "codex-sandbox-"));
	});

	afterEach(() => {
		asPlatform(realPlatform);
		rmSync(codex.homeDir, { recursive: true, force: true });
	});

	it("grants the sandbox group and each capability SID, and never Everyone", async () => {
		writeSids({ readonly: READONLY, writable_root_by_path: { "c:/x": ROOT } });

		openPipeToCodexSandbox();
		await settle();

		const script = runMock.mock.calls[0][0];
		expect(script).toContain(`@('${READONLY}', '${ROOT}')`);
		expect(script).toContain("'CodexSandboxUsers'");
		expect(script).toContain("'assist-test'");
		expect(script).not.toContain("S-1-1-0");
	});

	it("ignores well-known SIDs and anything else that is not a capability SID", async () => {
		writeSids({ readonly: "S-1-1-0", workspace: "'; whoami; '" });

		openPipeToCodexSandbox();
		await settle();

		expect(runMock).not.toHaveBeenCalled();
	});

	it("grants again only when the SIDs or the sandbox accounts change", async () => {
		writeSids({ readonly: READONLY });
		openPipeToCodexSandbox();
		await settle();
		await fileChanged();
		expect(runMock).toHaveBeenCalledTimes(1);

		writeSids({ readonly: READONLY, workspace: ROOT });
		await fileChanged();
		expect(runMock).toHaveBeenCalledTimes(2);

		mkdirSync(join(codex.homeDir, ".sandbox"));
		writeFileSync(join(codex.homeDir, ".sandbox", "setup_marker.json"), "{}");
		await fileChanged();
		expect(runMock).toHaveBeenCalledTimes(3);
	});

	it("stops after repeated failures", async () => {
		writeSids({ readonly: READONLY });
		runMock.mockRejectedValue(new Error("denied"));

		openPipeToCodexSandbox();
		await settle();

		expect(runMock).toHaveBeenCalledTimes(3);
	});

	it("does nothing off Windows", async () => {
		asPlatform("linux");
		writeSids({ readonly: READONLY });

		openPipeToCodexSandbox();
		await settle();

		expect(runMock).not.toHaveBeenCalled();
		expect(watchFile).not.toHaveBeenCalled();
	});
});
