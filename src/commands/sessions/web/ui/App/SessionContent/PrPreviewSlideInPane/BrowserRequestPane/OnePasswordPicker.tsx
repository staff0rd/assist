import { Button, TextField, Typography } from "@mui/material";
import type { OfferedLogins } from "../../../../../../shared/onePasswordPaths";

/** The site's logins to choose from, in place of the typed fields. */
export function OnePasswordPicker({
	logins,
	chosen,
	disabled,
	onChoose,
	onTypeInstead,
}: Pick<OfferedLogins, "logins"> & {
	chosen: string | undefined;
	disabled: boolean;
	onChoose: (id: string) => void;
	onTypeInstead: () => void;
}) {
	return (
		<>
			<TextField
				select
				fullWidth
				label="1Password login"
				value={chosen}
				onChange={(event) => onChoose(event.target.value)}
				disabled={disabled}
				slotProps={{ select: { native: true }, htmlInput: { name: "login" } }}
			>
				{logins.map(({ id, title, vault }) => (
					<option key={id} value={id}>
						{vault ? `${title} (${vault})` : title}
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
