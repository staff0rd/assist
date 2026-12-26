const UNITS = new Set(["br", "code", "kbd", "samp", "svg", "wbr"]);

const INLINE = new Set([
	...UNITS,
	"a",
	"abbr",
	"b",
	"cite",
	"del",
	"em",
	"i",
	"ins",
	"mark",
	"q",
	"s",
	"small",
	"span",
	"strong",
	"sub",
	"sup",
	"time",
	"u",
]);

/** Inline elements, and those of them that only ever change as a whole. */
export const inlineTags = { all: INLINE, units: UNITS };
