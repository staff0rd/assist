import { Alert, FormLabel, Stack, TextField, Typography } from "@mui/material";
import { type InputHTMLAttributes, useId } from "react";
import type { SigninField } from "../../../../../../../extension/browserLink/types";
import type { useSigninForm } from "./useSigninForm";

const plain = { autoCapitalize: "none", autoCorrect: "off", spellCheck: false };

const INPUTS: Record<
	SigninField,
	{ label: string; type: string; input: InputHTMLAttributes<HTMLInputElement> }
> = {
	username: {
		label: "Username or email",
		type: "text",
		input: { ...plain, autoComplete: "username" },
	},
	password: {
		label: "Password",
		type: "password",
		input: { ...plain, autoComplete: "current-password" },
	},
	code: {
		label: "One-time code",
		type: "text",
		input: { ...plain, autoComplete: "one-time-code", inputMode: "numeric" },
	},
};

export function SigninFields({
	host,
	form: { fields, values, busy, error, change },
}: {
	host: string;
	form: ReturnType<typeof useSigninForm>;
}) {
	const id = useId();
	return (
		<>
			{error && <Alert severity="error">{error}</Alert>}
			{fields.map((name) => {
				const { label, type, input } = INPUTS[name];
				return (
					<Stack key={name} spacing={0.5}>
						<FormLabel htmlFor={`${id}-${name}`}>{label}</FormLabel>
						<TextField
							id={`${id}-${name}`}
							name={name}
							type={type}
							fullWidth
							value={values[name] ?? ""}
							onChange={(event) => change(name, event.target.value)}
							disabled={busy}
							slotProps={{ htmlInput: input }}
						/>
					</Stack>
				);
			})}
			<Typography variant="body2" color="text.secondary">
				These go straight to {host} in Firefox. The agent never sees them, and
				assist does not save or log them.
			</Typography>
		</>
	);
}
