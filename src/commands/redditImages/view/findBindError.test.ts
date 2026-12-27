import { expect, it } from "vitest";
import { findBindError } from "./findBindError";

it("reports nothing for an address of this computer", async () => {
	expect(await findBindError("127.0.0.1")).toBeUndefined();
});

it("reports why another computer's address cannot be used", async () => {
	expect(await findBindError("192.0.2.1")).toBe("EADDRNOTAVAIL");
});
