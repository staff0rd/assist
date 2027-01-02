import { Alert, Button, TextField, Typography } from "@mui/material";
import type { OfferedLogins } from "../../../../../../shared/onePasswordPaths";

function loginText({
	title,
	vault,
	account,
}: OfferedLogins["logins"][number]): string {
	const where = [account?.name, vault].filter(Boolean).join(", ");
	return where ? `${title} (${where})` : title;
}

/** The site's logins to choose from, in place of the typed fields. */
export function OnePasswordPicker({
	logins,
	warnings,
	chosen,
	disabled,
	onChoose,
	onTypeInstead,
}: Pick<OfferedLogins, "logins"> & {
	warnings: string[];
	chosen: string | undefined;
	disabled: boolean;
	onChoose: (id: string) => void;
	onTypeInstead: () => void;
}) {
	return (
		<>
			{warnings.map((warning) => (
				<Alert key={warning} severity="warning">
					{warning}
				</Alert>
			))}
			<TextField
				select
				fullWidth
				label="1Password login"
				value={chosen}
				onChange={(event) => onChoose(event.target.value)}
				disabled={disabled}
				slotProps={{ select: { native: true }, htmlInput: { name: "login" } }}
			>
				{logins.map((login) => (
					<option key={login.id} value={login.id}>
						{loginText(login)}
					</option>
				))}
			</TextField>
			<Typography variant="body2" color="text.secondary">
				Its username, password and one-time code are used as the site asks for
				them. They are not shown here.
			</Typography>
			<Button
				variant="outlined"
				sx={{ alignSelf: "flex-start" }}
				disabled={disabled}
				onClick={onTypeInstead}
			>
				Type the details instead
			</Button>
		</>
	);
}
