import { describe, expect, it } from "vitest";
import { launchFailure } from "./launchFailure";

const failed = (details: object) =>
	Object.assign(
		new Error("Command failed: powershell.exe -Command $p"),
		details,
	);

describe("launchFailure", () => {
	it.each([
		{
			when: "WSL can't start Windows programs",
			error: failed({
				code: 1,
				stderr:
					"<3>WSL (9 - ) ERROR: UtilBindVsockAnyPort:317: socket failed 1\n",
			}),
			says: "<3>WSL (9 - ) ERROR: UtilBindVsockAnyPort:317: socket failed 1",
		},
		{
			when: "PowerShell fails",
			error: failed({
				code: 1,
				stderr:
					"Start-Process : The system cannot find\r\nthe file specified.\r\nAt line:1 char:34\r\n+ ... Start-Process",
			}),
			says: "Start-Process : The system cannot find the file specified.",
		},
		{
			when: "nothing was printed",
			error: failed({ code: 3, stderr: "" }),
			says: "exit code 3",
		},
		{
			when: "it ran out of time",
			error: failed({ code: null, killed: true, stderr: "" }),
			says: "it took too long and was stopped",
		},
		{
			when: "the program is missing",
			error: Object.assign(new Error("spawn /opt/firefox ENOENT"), {
				code: "ENOENT",
			}),
			says: "spawn /opt/firefox ENOENT",
		},
	])("explains when $when", ({ error, says }) => {
		expect(launchFailure(error)).toBe(says);
	});
});
