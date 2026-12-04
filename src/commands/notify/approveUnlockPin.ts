import { unlinkSync } from "node:fs";
import { sweepRestrictedDir } from "../codeComment/sweepRestrictedDir";
import { approveDocsUnlock } from "../docs/approveDocsUnlock";
import { getDocsUnlockPinPath } from "../docs/getDocsUnlockPinPath";
import { readDocsUnlockPinState } from "../docs/readDocsUnlockPinState";
import { approveSchemaUnlock } from "../schema/approveSchemaUnlock";
import { getSchemaUnlockPinPath } from "../schema/getSchemaUnlockPinPath";
import { readSchemaUnlockPinState } from "../schema/readSchemaUnlockPinState";

const PIN_PATTERN = /^\d{3}$/;

export const APP_PIN_AREAS = new Set(["docs", "schema"]);

async function approveDocs(pin: string): Promise<string | undefined> {
	const state = readDocsUnlockPinState(pin);
	if (!state) return undefined;
	unlinkSync(getDocsUnlockPinPath(pin));
	return approveDocsUnlock(state);
}

async function approveSchema(pin: string): Promise<string | undefined> {
	const state = readSchemaUnlockPinState(pin);
	if (!state) return undefined;
	unlinkSync(getSchemaUnlockPinPath(pin));
	return approveSchemaUnlock(state);
}

const approvers: Record<string, (pin: string) => Promise<string | undefined>> =
	{ docs: approveDocs, schema: approveSchema };

/** Approves an unlock the way `assist <area> confirm <pin>` does, returning the outcome instead of printing it. */
export async function approveUnlockPin(
	area: string,
	pin: string,
): Promise<string | undefined> {
	const approve = approvers[area];
	if (!approve || !PIN_PATTERN.test(pin)) return undefined;
	const exitCode = process.exitCode;
	try {
		sweepRestrictedDir();
		return await approve(pin);
	} catch {
		return undefined;
	} finally {
		// why: the confirm helpers set process.exitCode on refusal, which must not leak into the daemon's own exit
		process.exitCode = exitCode;
	}
}
