import { type FormEvent, useState } from "react";
import type {
	SigninField,
	SigninValues,
} from "../../../../../../../extension/browserLink/types";
import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";
import { sendSignin } from "./sendSignin";

export type SigninAsk = NonNullable<BrowserRequestDetails["signin"]>;

const sentence = (text: string): string =>
	`${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

/** Holds what the user types only until it is sent. */
export function useSigninForm(
	{ request, fields }: SigninAsk,
	node: string | undefined,
) {
	const [values, setValues] = useState<SigninValues>({});
	const [sending, setSending] = useState(false);
	const [sent, setSent] = useState(false);
	const [error, setError] = useState<string>();
	const busy = sending || sent;
	const ready = !busy && fields.every((name) => values[name]);

	async function submit(event: FormEvent): Promise<void> {
		event.preventDefault();
		if (!ready) return;
		setSending(true);
		setError(undefined);
		const failure = await sendSignin(request, values, node);
		setSending(false);
		setSent(failure === undefined);
		if (failure === undefined) setValues({});
		else setError(sentence(failure));
	}

	return {
		fields,
		values,
		busy,
		sending,
		ready,
		error,
		submit,
		change: (name: SigninField, value: string) =>
			setValues((now) => ({ ...now, [name]: value })),
	};
}
