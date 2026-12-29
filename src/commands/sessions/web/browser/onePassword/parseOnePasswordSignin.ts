import { z } from "zod";
import type { OnePasswordSignin } from "../../../shared/onePasswordPaths";

const field = z.enum(["username", "password", "code"]);

const schema = z.object({
	request: z.string().min(1),
	host: z.string().min(1),
	// why: it becomes an argument of the 1Password CLI, so it must not read as an option
	login: z.string().regex(/^[a-z\d]+$/i),
	fields: z.array(field).min(1),
	later: z.array(field).optional(),
	node: z.string().min(1).optional(),
});

export const parseOnePasswordSignin = (
	body: unknown,
): OnePasswordSignin | undefined => schema.safeParse(body).data;
