import type { SigninField } from "../../extension/browserLink/types";
import type { OpRunner } from "./createOpRunner";
import { type OpField, readOpItem } from "./readOpItem";

type Login = {
	id: string;
	title: string;
	vault: string;
	websites: string[];
	/** The address that gives its one-time codes. */
	otpauth?: string;
} & Partial<Record<SigninField, string>>;

function purposeValue(fields: OpField[], purpose: string): string | undefined {
	const value = fields.find((field) => field.purpose === purpose)?.value;
	return value || undefined;
}

/** Reads the item's username, password and current one-time code into this process; they are never printed. `account` is the ID of the account it is in, when there are several. */
export async function readLogin(
	op: OpRunner,
	item: string,
	account?: string,
): Promise<Login> {
	const {
		id,
		title,
		vault,
		fields = [],
		urls = [],
	} = await readOpItem(op, item, account);
	const username = purposeValue(fields, "USERNAME");
	const password = purposeValue(fields, "PASSWORD");
	const otp = fields.find((field) => field.type === "OTP");
	const code = otp?.totp || undefined;
	return {
		id,
		title,
		vault: vault?.name ?? "",
		websites: urls.flatMap(({ href }) => (href ? [href] : [])),
		...(otp?.value && { otpauth: otp.value }),
		...(username !== undefined && { username }),
		...(password !== undefined && { password }),
		...(code !== undefined && { code }),
	};
}
