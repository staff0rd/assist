import type { Theme } from "@mui/material/styles";
import { changeBarSx } from "./diffMarksSx/changeBarSx";
import { removedBlockSx } from "./diffMarksSx/removedBlockSx";
import { wordMarksSx } from "./diffMarksSx/wordMarksSx";

export const diffMarksSx = (t: Theme) => ({
	...wordMarksSx(t),
	...changeBarSx(t),
	...removedBlockSx(t),
});
