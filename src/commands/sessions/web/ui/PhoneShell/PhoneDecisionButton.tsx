import Button, { type ButtonProps } from "@mui/material/Button";

const buttonSx = { borderRadius: "12px", flex: 1, fontWeight: 600 } as const;
const wideSx = { ...buttonSx, flex: 1.3 } as const;

export function PhoneDecisionButton({
	wide = false,
	...props
}: Omit<ButtonProps, "sx"> & { wide?: boolean }) {
	return <Button disableElevation sx={wide ? wideSx : buttonSx} {...props} />;
}
