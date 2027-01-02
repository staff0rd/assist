import { showMouseAt } from "./showMouseAt";
import type { SigninField, SigninValues } from "./types";
import { typeIntoElement } from "./typeIntoElement";

/** Types each named field's value where `inputs` finds it, and returns the names of those typed. */
export async function typeSigninFields(
	names: SigninField[],
	values: SigninValues,
	inputs: () => Partial<Record<SigninField, HTMLElement>>,
): Promise<SigninField[]> {
	const filled: SigninField[] = [];
	for (const name of names) {
		const value = values[name];
		const field = inputs()[name];
		if (value === undefined || !field) continue;
		await showMouseAt(field, "outline");
		// why: the page may have replaced the field during the glide
		const current = inputs()[name];
		if (!current) continue;
		await typeIntoElement(current, value);
		filled.push(name);
	}
	return filled;
}
