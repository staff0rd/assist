import { Alert, Typography } from "@mui/material";
import { OnePasswordFill } from "./OnePasswordFill";
import { SigninFieldInput } from "./SigninFieldInput";
import type { useSigninForm } from "./useSigninForm";

export function SigninFields({
	host,
	form: { fields, later, values, busy, error, change, onePassword },
}: {
	host: string;
	form: ReturnType<typeof useSigninForm>;
}) {
	const typing = onePassword.logins ? [] : fields;
	const laterNote = `${host} may ask for this next. You can leave it empty.`;
	return (
		<>
			{error && <Alert severity="error">{error}</Alert>}
			<OnePasswordFill onePassword={onePassword} disabled={busy} />
			{typing.map((name) => (
				<SigninFieldInput
					key={name}
					name={name}
					value={values[name] ?? ""}
					note={later.includes(name) ? laterNote : undefined}
					disabled={busy}
					onChange={(value) => change(name, value)}
				/>
			))}
			<Typography variant="body2" color="text.secondary">
				These go straight to {host} in Firefox. The agent never sees them, and
				assist does not save or log them.
			</Typography>
		</>
	);
}
