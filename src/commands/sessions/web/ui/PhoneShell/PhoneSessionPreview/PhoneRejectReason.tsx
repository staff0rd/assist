import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import type { Ref } from "react";
import { phoneFieldSx } from "../phoneFieldSx";

export function PhoneRejectReason({
	value,
	onChange,
	inputRef,
}: {
	value: string;
	onChange: (value: string) => void;
	inputRef?: Ref<HTMLInputElement>;
}) {
	return (
		<Box
			component="label"
			sx={{
				display: "flex",
				flexDirection: "column",
				gap: 0.5,
				fontSize: 13,
				color: "text.secondary",
			}}
		>
			Reason (sent on reject)
			<InputBase
				placeholder="Optional"
				value={value}
				inputRef={inputRef}
				onChange={(event) => onChange(event.target.value)}
				sx={phoneFieldSx}
			/>
		</Box>
	);
}
