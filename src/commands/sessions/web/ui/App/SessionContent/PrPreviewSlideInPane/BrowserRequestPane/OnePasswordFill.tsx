import { Alert, Button, Typography } from "@mui/material";
import { OnePasswordPicker } from "./OnePasswordPicker";
import type { useOnePassword } from "./useOnePassword";

/** Offers to fill the sign-in from 1Password, or else shows the logins to choose from. */
export function OnePasswordFill({
	onePassword,
	disabled,
}: {
	onePassword: ReturnType<typeof useOnePassword>;
	disabled: boolean;
}) {
	const { usable, problem, logins, chosen, lookingUp, notice } = onePassword;
	if (logins)
		return (
			<OnePasswordPicker
				logins={logins}
				warnings={onePassword.warnings}
				chosen={chosen}
				disabled={disabled}
				onChoose={onePassword.choose}
				onTypeInstead={onePassword.typeInstead}
			/>
		);
	return (
		<>
			{notice && <Alert severity="warning">{notice}</Alert>}
			{usable && (
				<Button
					variant="outlined"
					sx={{ alignSelf: "flex-start" }}
					disabled={disabled}
					loading={lookingUp}
					onClick={onePassword.open}
				>
					Fill from 1Password
				</Button>
			)}
			{!usable && problem && (
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ overflowWrap: "anywhere" }}
				>
					Fill from 1Password is not available: {problem}
				</Typography>
			)}
		</>
	);
}
