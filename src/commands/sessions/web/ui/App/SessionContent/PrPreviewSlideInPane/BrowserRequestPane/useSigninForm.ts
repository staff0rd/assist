import { type FormEvent, useEffect, useState } from "react";
import type {
	SigninField,
	SigninValues,
} from "../../../../../../../extension/browserLink/types";
import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";
import { sendSignin } from "./sendSignin";
import { typedDetails } from "./typedDetails";
import { useOnePassword } from "./useOnePassword";
import { useSigninSending } from "./useSigninSending";

export type SigninAsk = NonNullable<BrowserRequestDetails["signin"]>;

/** Holds what the user types only until it is sent. A sign-in's next step opens a form of its own. */
export function useSigninForm(ask: SigninAsk, node: string | undefined) {
	const { request, fields, later = [], problem } = ask;
	const onePassword = useOnePassword(ask, node);
	const [values, setValues] = useState<SigninValues>({});
	const { busy, error, attempt } = useSigninSending(problem);
	const picking = onePassword.logins !== undefined;
	const typed = fields.every((name) => values[name]?.trim());
	const ready = !busy && (picking || typed);

	async function send(): Promise<void> {
		const taken = await attempt(
			picking
				? onePassword.send
				: () => sendSignin(request, typedDetails(values), node),
		);
		if (taken) setValues({});
	}

	useEffect(() => {
		if (!problem && onePassword.takeCarryOn()) void send();
		// oxlint-disable-next-line react-hooks/exhaustive-deps -- once, as the step opens
	}, []);

	return {
		fields: [...fields, ...later],
		later,
		values,
		busy,
		ready,
		error,
		onePassword,
		submit(event: FormEvent): void {
			event.preventDefault();
			if (ready) void send();
		},
		change: (name: SigninField, value: string) =>
			setValues((now) => ({ ...now, [name]: value })),
	};
}
