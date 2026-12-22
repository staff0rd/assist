import { expect, it } from "vitest";
import { formatRunAllowance } from "./formatRunAllowance";

it("names the host and the local time the allowance ends", () => {
	expect(
		formatRunAllowance(
			{
				host: "uat.example.com",
				endsAt: new Date("2026-12-22T04:00:00Z").getTime(),
			},
			"Australia/Sydney",
		),
	).toBe(
		"ran without asking: scripts are allowed on uat.example.com until Tue 22 Dec 15:00 AEDT",
	);
});
