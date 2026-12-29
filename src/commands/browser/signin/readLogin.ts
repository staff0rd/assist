import type { SigninField } from "../../extension/browserLink/types";
import type { OpRunner } from "./createOpRunner";

type OpField = {
	purpose?: string;
	type?: string;
	value?: string;
	totp?: string;
};

type OpItem = {
	id: string;
	title: string;
	vault?: { name?: string };
	fields?: OpField[];
	urls?: { href?: string }[];
};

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

/** Reads the item's username, password and current one-time code into this process; they are never printed. */
export async function readLogin(op: OpRunner, item: string): Promise<Login> {
	const {
		id,
		title,
		vault,
		fields = [],
		urls = [],
	} = JSON.parse(
		await op(["item", "get", item, "--reveal", "--format", "json"]),
	) as OpItem;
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
