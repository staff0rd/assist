import Box from "@mui/material/Box";
import { raisedBgcolor } from "../../designSystem/raisedBgcolor";

const kbdSx = {
	fontFamily: "fontFamilyMono",
	bgcolor: raisedBgcolor,
	borderRadius: 1,
	px: 0.5,
};

export function WildcardHint() {
	return (
		<>
			Use{" "}
			<Box component="kbd" sx={kbdSx}>
				*
			</Box>{" "}
			and{" "}
			<Box component="kbd" sx={kbdSx}>
				?
			</Box>{" "}
			as wildcards
		</>
	);
}
