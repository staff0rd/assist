import { FormHelperText, FormLabel, Stack, TextField } from "@mui/material";
import { type InputHTMLAttributes, useId } from "react";
import type { SigninField } from "../../../../../../../extension/browserLink/types";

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

export function SigninFieldInput({
	name,
	value,
	note,
	disabled,
	onChange,
}: {
	name: SigninField;
	value: string;
	note: string | undefined;
	disabled: boolean;
	onChange: (value: string) => void;
}) {
	const id = useId();
	const noteId = note && `${id}-note`;
	const { label, type, input } = INPUTS[name];
	return (
		<Stack spacing={0.5}>
			<FormLabel htmlFor={id}>{label}</FormLabel>
			<TextField
				id={id}
				name={name}
				type={type}
				fullWidth
				value={value}
				onChange={(event) => onChange(event.target.value)}
				disabled={disabled}
				slotProps={{ htmlInput: { ...input, "aria-describedby": noteId } }}
			/>
			{note && <FormHelperText id={noteId}>{note}</FormHelperText>}
		</Stack>
	);
}
