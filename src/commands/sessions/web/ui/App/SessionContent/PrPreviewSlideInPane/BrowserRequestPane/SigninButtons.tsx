import Button, { type ButtonProps } from "@mui/material/Button";
import type { useSigninForm } from "./useSigninForm";

export function SigninButtons({
	form,
	disabled = false,
	sx,
	onDecline,
}: {
	form: ReturnType<typeof useSigninForm>;
	disabled?: boolean;
	sx?: ButtonProps["sx"];
	onDecline: () => void;
}) {
	return (
		<>
			<Button
				color="error"
				variant="outlined"
				sx={sx}
				disabled={disabled || form.busy}
				onClick={onDecline}
			>
				Don't sign in
			</Button>
			<Button
				type="submit"
				variant="contained"
				disableElevation
				sx={sx}
				disabled={disabled || !form.ready}
				loading={form.sending}
			>
				Sign in
			</Button>
		</>
	);
}
