import { Command } from "commander";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./extension/extension", () => ({ extension: vi.fn() }));

import { extension } from "./extension/extension";
import { registerExtension } from "./registerExtension";

const fetchMock = vi.fn();

async function parse(args: string[]): Promise<void> {
	const program = new Command();
	registerExtension(program);
	for (const command of [program, ...program.commands])
		command.exitOverride().configureOutput({ writeErr: () => {} });
	await program.parseAsync(["node", "assist", "extension", ...args]);
}

describe("registerExtension", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubGlobal("fetch", fetchMock);
	});

	it.each(["--url", "--sign"])(
		"rejects the retired %s option without packing or fetching",
		async (option) => {
			await expect(parse([option])).rejects.toMatchObject({
				code: "commander.unknownOption",
				exitCode: 1,
			});
			expect(extension).not.toHaveBeenCalled();
			expect(fetchMock).not.toHaveBeenCalled();
		},
	);

	it("packs the local build without options", async () => {
		await parse([]);
		expect(extension).toHaveBeenCalledOnce();
	});
});
