import Box from "@mui/material/Box";
import { PhoneCardHead, type PhoneCardHeadProps } from "../PhoneCardHead";

const eyebrowSx = {
	typography: "body2",
	fontWeight: 600,
	color: "warning.main",
} as const;

const titleSx = {
	fontSize: 19,
	fontWeight: 600,
	lineHeight: 1.3,
	overflowWrap: "anywhere",
} as const;

export function PhoneBrowserRequestHeading({
	title,
	eyebrow = "Browser request",
	...head
}: PhoneCardHeadProps & { title: string; eyebrow?: string }) {
	return (
		<>
			<PhoneCardHead {...head}>
				<Box sx={eyebrowSx}>{eyebrow}</Box>
			</PhoneCardHead>
			<Box sx={titleSx}>{title}</Box>
		</>
	);
}
