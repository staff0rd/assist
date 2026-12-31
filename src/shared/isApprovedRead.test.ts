import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { isApprovedRead } from "./isApprovedRead";

vi.mock("./loadCliReads", () => ({
	findCliRead: (cmd: string) => {
		if (cmd.startsWith("gh repo view")) return "gh repo view";
		if (cmd.startsWith("assist config get")) return "assist config get";
		if (cmd.startsWith("assist github issue fix-structure")) {
			return "assist github issue fix-structure";
		}
		if (cmd.startsWith("assist releases")) return "assist releases";
		if (cmd.startsWith("assist sessions nodes")) return "assist sessions nodes";
		if (cmd.startsWith("assist browser tabs")) return "assist browser tabs";
		if (cmd.startsWith("assist browser logins")) return "assist browser logins";
		if (cmd.startsWith("assist ask-docs")) return "assist ask-docs";
		return undefined;
	},
	findCliWrite: (cmd: string) =>
		cmd.startsWith("assist commit") ? "assist commit" : undefined,
}));

vi.mock("./isGhApiRead", () => ({
	isGhApiRead: (cmd: string) =>
		cmd.startsWith("gh api") && !cmd.includes("-X POST"),
}));

vi.mock("./matchesAllow", () => ({
	matchesAllow: (_toolName: string, cmd: string) =>
		cmd.startsWith("date") ? "date" : undefined,
}));

const siblingDir = resolve(process.cwd(), "../sibling");

vi.mock("./readSettingsPerms", () => ({
	readSettingsPerms: (key: string) => {
		if (key === "allow") {
			return ["Read(/tmp/allowed/**)", "Read(../sibling/**)", "Bash(date:*)"];
		}
		return [];
	},
}));

describe("isApprovedRead", () => {
	describe("when the command matches a CLI read", () => {
		it("should return a read-only CLI reason", () => {
			const command = "gh repo view owner/repo";

			const result = isApprovedRead(command);

			expect(result).toBe("Read-only CLI command: gh repo view");
		});
	});

	describe("when the command is a read-only gh api call", () => {
		it("should return a gh api reason", () => {
			const command = "gh api repos/owner/repo";

			const result = isApprovedRead(command);

			expect(result).toBe("Read-only gh api command");
		});
	});

	describe("when the command reveals a config secret", () => {
		it("should approve a masked config read", () => {
			const result = isApprovedRead("assist config get litellm.apiKey");

			expect(result).toBe("Read-only CLI command: assist config get");
		});

		it("should not approve the same read with --reveal", () => {
			const result = isApprovedRead(
				"assist config get litellm.apiKey --reveal",
			);

			expect(result).toBeUndefined();
		});
	});

	describe("when the command applies an issue subtree fix", () => {
		it("should approve the dry run", () => {
			const result = isApprovedRead(
				"assist github issue fix-structure org/repo#1",
			);

			expect(result).toBe(
				"Read-only CLI command: assist github issue fix-structure",
			);
		});

		it("should not approve the same command with --apply", () => {
			const result = isApprovedRead(
				"assist github issue fix-structure org/repo#1 --apply",
			);

			expect(result).toBeUndefined();
		});
	});

	describe("when the command is a releases subcommand", () => {
		it("should approve listing the declared streams", () => {
			const result = isApprovedRead("assist releases list");

			expect(result).toBe("Read-only CLI command: assist releases");
		});

		it("should not approve configure, which rewrites the config", () => {
			const result = isApprovedRead("assist releases configure owner/name");

			expect(result).toBeUndefined();
		});
	});

	describe("when the command is a sessions nodes subcommand", () => {
		it("should approve listing the nodes", () => {
			expect(isApprovedRead("assist sessions nodes --json")).toBe(
				"Read-only CLI command: assist sessions nodes",
			);
		});

		it("should not approve link or unlink, which rewrite the config", () => {
			expect(
				isApprovedRead("assist sessions nodes link pc-windows http://x"),
			).toBeUndefined();
			expect(
				isApprovedRead("assist sessions nodes unlink pc-windows"),
			).toBeUndefined();
		});
	});

	describe("when the command is assist browser tabs", () => {
		it("should approve listing tabs but not opening, closing or focusing one", () => {
			expect(isApprovedRead("assist browser tabs")).toBeDefined();
			for (const flag of ["--open https://x.com", "--close 4", "--focus 4"])
				expect(isApprovedRead(`assist browser tabs ${flag}`)).toBeUndefined();
		});
	});

	describe("when the command is assist browser logins", () => {
		it("should approve listing logins but not removing one", () => {
			expect(isApprovedRead("assist browser logins")).toBeDefined();
			for (const args of ["remove admin", "--server http://x remove admin"])
				expect(isApprovedRead(`assist browser logins ${args}`)).toBeUndefined();
		});
	});

	describe("when the command is assist ask-docs", () => {
		it("should approve asking but not confirming the user's pin", () => {
			expect(
				isApprovedRead("assist ask-docs --title 'Confirm x' --body -"),
			).toBeDefined();
			for (const args of [
				"confirm 123",
				"--title x confirm 123",
				"'confirm' 1",
			])
				expect(isApprovedRead(`assist ask-docs ${args}`)).toBeUndefined();
		});
	});

	describe("when the command is a write gh api call", () => {
		it("should return undefined", () => {
			const command = "gh api repos/owner/repo -X POST";

			const result = isApprovedRead(command);

			expect(result).toBeUndefined();
		});
	});

	describe("when the command matches a settings allow entry", () => {
		it("should return an allowed-by-settings reason", () => {
			const command = "date";

			const result = isApprovedRead(command);

			expect(result).toBe("Allowed by settings: date");
		});
	});

	describe("when the command is a safe shell builtin", () => {
		it("should approve 'true'", () => {
			expect(isApprovedRead("true")).toBe("safe shell builtin: true");
		});

		it("should approve 'false'", () => {
			expect(isApprovedRead("false")).toBe("safe shell builtin: false");
		});
	});

	describe("when the command is unrecognised", () => {
		it("should return undefined", () => {
			const command = "rm -rf /";

			const result = isApprovedRead(command);

			expect(result).toBeUndefined();
		});
	});

	describe("when the command is cd to the current directory", () => {
		it("should approve cd with an absolute path", () => {
			const command = `cd ${process.cwd()}`;

			const result = isApprovedRead(command);

			expect(result).toBe("cd to current directory");
		});

		it("should approve cd .", () => {
			const command = "cd .";

			const result = isApprovedRead(command);

			expect(result).toBe("cd to current directory");
		});

		it("should approve cd with a trailing slash", () => {
			const command = `cd ${process.cwd()}/`;

			const result = isApprovedRead(command);

			expect(result).toBe("cd to current directory");
		});

		it.skipIf(process.platform !== "win32")(
			"should approve cd via MSYS path (/c/...)",
			() => {
				const cwd = process.cwd();
				const msys = `/${cwd[0].toLowerCase()}${cwd.slice(2).replace(/\\/g, "/")}`;
				const command = `cd ${msys}`;

				const result = isApprovedRead(command);

				expect(result).toBe("cd to current directory");
			},
		);
	});

	describe("when the command is cd with unusual whitespace", () => {
		it("should approve cd with extra spaces before the path", () => {
			const command = `cd   ${process.cwd()}`;

			const result = isApprovedRead(command);

			expect(result).toBe("cd to current directory");
		});

		it("should approve cd . with extra spaces", () => {
			const command = "cd   .";

			const result = isApprovedRead(command);

			expect(result).toBe("cd to current directory");
		});
	});

	describe("when the command is bare cd", () => {
		it("should return undefined because bare cd goes to $HOME", () => {
			const command = "cd";

			const result = isApprovedRead(command);

			expect(result).toBeUndefined();
		});
	});

	describe("when the command is cd to a different directory", () => {
		it("should return undefined", () => {
			const command = "cd /tmp";

			const result = isApprovedRead(command);

			expect(result).toBeUndefined();
		});
	});

	describe("when the command is cd to a Read-allowed directory", () => {
		it("should approve cd to an absolute path covered by Read entry", () => {
			const result = isApprovedRead("cd /tmp/allowed");

			expect(result).toBe(
				"cd to Read-allowed directory: Read(/tmp/allowed/**)",
			);
		});

		it("should approve cd to a subdirectory of a Read entry", () => {
			const result = isApprovedRead("cd /tmp/allowed/sub/dir");

			expect(result).toBe(
				"cd to Read-allowed directory: Read(/tmp/allowed/**)",
			);
		});

		it("should approve cd when Read entry uses a relative path", () => {
			const result = isApprovedRead(`cd ${siblingDir}`);

			expect(result).toBe("cd to Read-allowed directory: Read(../sibling/**)");
		});

		it("should reject cd to a directory not covered by any Read entry", () => {
			const result = isApprovedRead("cd /tmp/forbidden");

			expect(result).toBeUndefined();
		});

		it("should reject bare cd even with Read entries present", () => {
			const result = isApprovedRead("cd");

			expect(result).toBeUndefined();
		});

		it("should not match a directory that shares a prefix but is not a child", () => {
			const result = isApprovedRead("cd /tmp/allowed-extra");

			expect(result).toBeUndefined();
		});
	});
});
