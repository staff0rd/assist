import { execFile } from "node:child_process";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { downloadOriginal } from "./downloadOriginal";

vi.mock("node:child_process", () => ({ execFile: vi.fn() }));

const URL_ = "https://i.redd.it/abc.jpeg";

type Done = (error: Error | null, output?: { stdout: string }) => void;

function curlAnswers(stdout: string, error: Error | null = null): void {
	vi.mocked(execFile).mockImplementation(((...args: unknown[]) =>
		(args.at(-1) as Done)(error, { stdout })) as never);
}

beforeEach(() => vi.clearAllMocks());

describe("downloadOriginal", () => {
	it("runs curl over https without following redirects or reading .curlrc", async () => {
		curlAnswers("200 image/jpeg");
		await downloadOriginal(URL_, "/tmp/out");
		const [command, args] = vi.mocked(execFile).mock.calls[0];
		expect(command).toBe("curl");
		expect(args?.[0]).toBe("-q");
		expect(args).toEqual(
			expect.arrayContaining(["--proto", "=https", "--max-redirs", "0", URL_]),
		);
		expect(args).not.toContain("--location");
	});

	it.each([
		"http://i.redd.it/abc.jpeg",
		"https://preview.redd.it/abc.jpeg",
		"https://i.redd.it.example.com/abc.jpeg",
		"https://i.redd.it:8443/abc.jpeg",
	])("refuses %s", async (url) => {
		await expect(downloadOriginal(url, "/tmp/out")).rejects.toThrow("refusing");
		expect(execFile).not.toHaveBeenCalled();
	});

	it.each([
		["http-error", "403 text/html"],
		["http-error", "429 image/jpeg"],
		["http-error", "302 image/jpeg"],
		["http-unavailable", "503 text/html"],
		["not-an-image", "200 text/html; charset=utf-8"],
		["not-an-image", "200 "],
	])("stops with %s on %j", async (code, answer) => {
		curlAnswers(answer);
		await expect(downloadOriginal(URL_, "/tmp/out")).rejects.toMatchObject({
			code,
			url: URL_,
		});
	});

	it("stops without calling it a block when curl fails", async () => {
		curlAnswers("", new Error("curl: (6) could not resolve host"));
		await expect(downloadOriginal(URL_, "/tmp/out")).rejects.toMatchObject({
			code: "download-failed",
		});
	});
});
