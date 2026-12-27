import Box from "@mui/material/Box";
import { CompactionDivider } from "./CompactionRow/CompactionDivider";
import { CompactionSummary } from "./CompactionRow/CompactionSummary";
import { useSearchDisclosure } from "./useSearchDisclosure";

export function CompactionRow({ text, term }: { text: string; term: string }) {
	const { open, matches, toggle } = useSearchDisclosure(text, term);
	return (
		<Box>
			<CompactionDivider open={open} onToggle={toggle} />
			{open && <CompactionSummary text={text} term={matches ? term : ""} />}
		</Box>
	);
}
