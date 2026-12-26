import { execFileSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { readDefaultsPolicies } from "./readDefaultsPolicies";
import { runTool } from "./runTool";
import { writeDefaultsPolicies } from "./writeDefaultsPolicies";

const DOMAIN = `assist.test.readDefaultsPolicies.${process.pid}`;
const URL = "file:///Users/me/.assist/extension/assist-extension.xpi";

describe.runIf(process.platform === "darwin")(
	"readDefaultsPolicies on macOS",
	() => {
		afterEach(() => {
			runTool("defaults", ["delete", DOMAIN]);
		});

		it("returns nothing for a domain that does not exist", () => {
			expect(readDefaultsPolicies(runTool, DOMAIN, ["Preferences"])).toEqual(
				{},
			);
		});

		it("reads back what writeDefaultsPolicies wrote, scalars included, and skips other keys", () => {
			execFileSync("defaults", ["write", DOMAIN, "Other", "-data", "00ff"]);
			expect(writeDefaultsPolicies(DOMAIN, URL)).toBe(true);
			const read = readDefaultsPolicies(runTool, DOMAIN, [
				"OverrideFirstRunPage",
				"DontCheckDefaultBrowser",
				"ExtensionSettings",
				"Missing",
			]);
			expect(read).toEqual({
				OverrideFirstRunPage: "",
				DontCheckDefaultBrowser: true,
				ExtensionSettings: {
					"assist@staff0rd.github.io": {
						installation_mode: "normal_installed",
						install_url: URL,
						updates_disabled: true,
					},
				},
			});
			expect(writeDefaultsPolicies(DOMAIN, URL)).toBe(false);
		});
	},
);
