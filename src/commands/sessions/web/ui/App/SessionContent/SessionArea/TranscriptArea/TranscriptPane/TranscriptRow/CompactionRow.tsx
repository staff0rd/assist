import Box from "@mui/material/Box";
import { useState } from "react";
import { CompactionDivider } from "./CompactionRow/CompactionDivider";
import { CompactionSummary } from "./CompactionRow/CompactionSummary";

export function CompactionRow({ text, term }: { text: string; term: string }) {
	const matches =
		term !== "" && text.toLowerCase().includes(term.toLowerCase());
	const [toggled, setToggled] = useState<{ term: string; open: boolean }>();
	// why: a toggle holds only for the search it was made under, so a later search that matches opens the summary again
	const open = toggled?.term === term ? toggled.open : matches;
	return (
		<Box>
			<CompactionDivider
				open={open}
				onToggle={() => setToggled({ term, open: !open })}
			/>
			{open && <CompactionSummary text={text} term={matches ? term : ""} />}
		</Box>
	);
}
