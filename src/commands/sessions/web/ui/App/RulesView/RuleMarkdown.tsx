import type { Theme } from "@mui/material/styles";
import { useMemo } from "react";
import { MarkdownHtml } from "../../../../../backlog/web/ui/components/MarkdownHtml";
import { markdownContentSx } from "../../../../../backlog/web/ui/components/markdownSx";
import { markSx } from "./markSx";
import { ruleMarkdownHtml } from "./ruleMarkdownHtml";

const ruleMarkdownSx = (color: string) => (theme: Theme) => ({
	...markdownContentSx(theme),
	mt: 0.25,
	color,
	fontSize: "body2.fontSize",
	lineHeight: theme.typography.body2.lineHeight ?? "inherit",
	textWrap: "pretty",
	overflowWrap: "anywhere",
	"& a:not([href])": { color: "inherit", textDecoration: "none" },
	"& mark": markSx(theme),
});

type Props = { text: string; pattern: RegExp | undefined; color: string };

export function RuleMarkdown({ text, pattern, color }: Props) {
	const html = useMemo(() => ruleMarkdownHtml(text, pattern), [text, pattern]);
	return <MarkdownHtml sx={ruleMarkdownSx(color)} html={html} />;
}
