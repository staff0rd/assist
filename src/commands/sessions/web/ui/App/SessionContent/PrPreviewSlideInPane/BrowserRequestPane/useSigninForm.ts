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

/** What was typed, without the spaces that authenticator apps show in a code. */
function given({ code, ...values }: SigninValues): SigninValues {
	const all = { ...values, code: code?.replace(/\s/g, "") };
	return Object.fromEntries(Object.entries(all).filter(([, value]) => value));
}

/** Holds what the user types only until it is sent. A sign-in's next step opens a form of its own. */
export function useSigninForm(
	{ request, fields, later = [], problem }: SigninAsk,
	node: string | undefined,
) {
	const [values, setValues] = useState<SigninValues>({});
	const [sending, setSending] = useState(false);
	const [sent, setSent] = useState(false);
	const [error, setError] = useState(problem);
	const busy = sending || sent;
	const ready = !busy && fields.every((name) => values[name]?.trim());

	async function submit(event: FormEvent): Promise<void> {
		event.preventDefault();
		if (!ready) return;
		setSending(true);
		setError(undefined);
		const failure = await sendSignin(request, given(values), node);
		setSending(false);
		setSent(failure === undefined);
		if (failure === undefined) setValues({});
		else setError(sentence(failure));
	}

	return {
		fields: [...fields, ...later],
		later,
		values,
		busy,
		ready,
		error,
		submit,
		change: (name: SigninField, value: string) =>
			setValues((now) => ({ ...now, [name]: value })),
	};
}
