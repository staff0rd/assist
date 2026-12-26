import { accessibleName } from "./accessibleName";
import type { RefMap } from "./createRefMap";
import { fileInputsIn, isFileInput } from "./fileInputsIn";
import { actionableAt } from "./actionableAt";

const MAX_LISTED = 20;

function describeInput(refs: RefMap, input: HTMLInputElement): string {
	const attributes = ["id", "name", "accept"].flatMap((name) => {
		const value = input.getAttribute(name);
		return value ? [`${name}=${JSON.stringify(value)}`] : [];
	});
	const label = accessibleName(input, "");
	return [
		`[${refs.refFor(input)}]`,
		...(label ? [JSON.stringify(label)] : []),
		...attributes,
	].join(" ");
}

function onlyFileInput(refs: RefMap): HTMLInputElement {
	const inputs = fileInputsIn(document);
	if (inputs.length === 0)
		throw new Error(
			"the page has no file input; it may appear only after a click, and one in an embedded page needs its ref",
		);
	if (inputs.length === 1) return inputs[0];
	const lines = inputs
		.slice(0, MAX_LISTED)
		.map((input) => `  ${describeInput(refs, input)}`);
	if (inputs.length > MAX_LISTED)
		lines.push(`  … ${inputs.length - MAX_LISTED} more`);
	throw new Error(
		[
			`the page has ${inputs.length} file inputs; pass the ref of one:`,
			...lines,
		].join("\n"),
	);
}

export function resolveFileInput(refs: RefMap, ref?: string): HTMLInputElement {
	if (ref === undefined) return onlyFileInput(refs);
	const element = actionableAt(refs, ref);
	if (!isFileInput(element)) throw new Error(`${ref} is not a file input`);
	return element;
}
