import { Box, Button, Stack } from "@mui/material";
import { SigninButtons } from "./SigninButtons";
import type { useSigninForm } from "./useSigninForm";

export function SigninActions({
	form,
	onShow,
	onDecline,
}: {
	form: ReturnType<typeof useSigninForm>;
	onShow: (() => void) | undefined;
	onDecline: () => void;
}) {
	return (
		<Stack
			direction="row"
			useFlexGap
			spacing={1}
			sx={{ px: 2, py: 1.5, flexWrap: "wrap" }}
		>
			{onShow && <Button onClick={onShow}>Show in Firefox</Button>}
			<Box sx={{ flex: 1 }} />
			<SigninButtons form={form} onDecline={onDecline} />
		</Stack>
	);
}
