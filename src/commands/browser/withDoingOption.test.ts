import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { registerBrowser } from "../registerBrowser";
import { withDoingOption } from "./withDoingOption";

function isolate(command: Command): void {
	command.exitOverride().configureOutput({ writeErr: () => undefined });
	for (const child of command.commands) isolate(child);
}

async function runProbe(args: string[]) {
	const action = vi.fn();
	const program = new Command();
	withDoingOption(program.command("probe")).action(action);
	isolate(program);
	const error = await program
		.parseAsync(["probe", ...args], { from: "user" })
		.then(() => undefined)
		.catch((error: Error & { exitCode: number }) => error);
	return { action, error };
}

describe("withDoingOption", () => {
	it("passes the trimmed description to the action", async () => {
		const { action } = await runProbe(["--doing", "  Opening order 1042 "]);
		expect(action.mock.calls[0][0]).toEqual({ doing: "Opening order 1042" });
	});

	it("accepts exactly 60 characters", async () => {
		const { action } = await runProbe(["--doing", "x".repeat(60)]);
		expect(action).toHaveBeenCalledOnce();
	});

	it.each([
		["missing", []],
		["empty", ["--doing", ""]],
		["blank", ["--doing", "   "]],
		["over 60 characters", ["--doing", "x".repeat(61)]],
	])("fails before the action when %s", async (_case, args) => {
		const { action, error } = await runProbe(args);
		expect(action).not.toHaveBeenCalled();
		expect(error?.exitCode).toBe(1);
		expect(error?.message).toContain("--doing");
		expect(error?.message).toContain("1 to 60 characters");
	});

	it.each([
		["read"],
		["find", "cart"],
		["snapshot"],
		["inspect", "h1"],
		["click", "ref_1"],
		["type", "ref_1", "usb"],
		["upload", "missing.pdf"],
		["run", "--file", "missing.js"],
		["navigate", "example.com"],
		["screenshot"],
		["console"],
		["tabs", "--open", "example.com"],
		["tabs", "--focus", "4"],
	])(
		"is required by browser %s, without contacting the server",
		async (...args) => {
			const fetched = vi.spyOn(globalThis, "fetch");
			const program = new Command();
			registerBrowser(program);
			isolate(program);
			await expect(
				program.parseAsync(["browser", ...args], { from: "user" }),
			).rejects.toThrow("--doing");
			expect(fetched).not.toHaveBeenCalled();
			fetched.mockRestore();
		},
	);

	it.each([
		["status"],
		["tabs"],
		["tabs", "--close", "4"],
		["console", "--all"],
	])("is not needed by browser %s %s", async (...args) => {
		const fetched = vi
			.spyOn(globalThis, "fetch")
			.mockRejectedValue(new Error("server down"));
		const exit = vi.spyOn(process, "exit").mockImplementation(() => {
			throw new Error("exited");
		});
		const logged = vi.spyOn(console, "error").mockReturnValue(undefined);
		const program = new Command();
		registerBrowser(program);
		isolate(program);
		await program
			.parseAsync(["browser", ...args], { from: "user" })
			.catch(() => undefined);
		expect(fetched).toHaveBeenCalled();
		for (const spy of [fetched, exit, logged]) spy.mockRestore();
	});

	it.each([
		[["--open", "example.com"], { action: "open", to: "https://example.com/" }],
		[["--focus", "4"], { action: "focus", tabId: 4 }],
	])("sends the description with tabs %j", async (args, action) => {
		const fetched = vi
			.spyOn(globalThis, "fetch")
			.mockResolvedValue(
				Response.json({ ok: true, version: "1", result: { tabs: [] } }),
			);
		const logged = vi.spyOn(console, "log").mockReturnValue(undefined);
		const program = new Command();
		registerBrowser(program);
		await program.parseAsync(
			["browser", "tabs", ...args, "--doing", "Testing"],
			{
				from: "user",
			},
		);
		expect(JSON.parse(String(fetched.mock.calls[0][1]?.body))).toMatchObject({
			op: "tabs",
			...action,
			doing: "Testing",
		});
		for (const spy of [fetched, logged]) spy.mockRestore();
	});
});
