import { Button, Stack } from "@mui/material";
import type { ReactNode } from "react";

export function AssistPopoverButtons({
	labels,
	disabled,
	onClick,
	trailing,
}: {
	labels: string[];
	disabled: boolean;
	onClick: (index: number) => void;
	trailing?: ReactNode;
}) {
	return (
		<Stack direction="row" spacing={1} sx={{ mt: 1 }}>
			{labels.map((label, index) => (
				<Button
					key={label}
					size="small"
					variant={index === 0 ? "contained" : "outlined"}
					disabled={disabled}
					onMouseDown={(event) => event.preventDefault()}
					onClick={() => onClick(index)}
				>
					{label}
				</Button>
			))}
			{trailing}
		</Stack>
	);
}
