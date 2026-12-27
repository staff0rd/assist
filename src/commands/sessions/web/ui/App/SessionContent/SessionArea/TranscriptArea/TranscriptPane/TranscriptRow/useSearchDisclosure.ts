import { useState } from "react";

export function useSearchDisclosure(text: string, term: string) {
	const matches =
		term !== "" && text.toLowerCase().includes(term.toLowerCase());
	const [toggled, setToggled] = useState<{ term: string; open: boolean }>();
	// why: a toggle holds only for the search it was made under, so a later search that matches opens the row again
	const open = toggled?.term === term ? toggled.open : matches;
	return { open, matches, toggle: () => setToggled({ term, open: !open }) };
}
