import Box from "@mui/material/Box";
import { nodeListSx } from "../../../HomeNodeGate/nodeListSx";

const kvSx = [
	nodeListSx.item,
	{ justifyContent: "space-between", fontSize: 15 },
] as const;
const kvValueSx = [nodeListSx.end, { fontFamily: "fontFamilyMono" }] as const;

export function KeyValue({ label, value }: { label: string; value: string }) {
	return (
		<Box sx={kvSx}>
			<span>{label}</span>
			<Box component="span" sx={kvValueSx}>
				{value}
			</Box>
		</Box>
	);
}
