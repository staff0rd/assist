import { z } from "zod";
import type { OnePasswordSignin } from "../../../shared/onePasswordPaths";

const field = z.enum(["username", "password", "code"]);

// why: it becomes an argument of the 1Password CLI, so it must not read as an option
const opId = z.string().regex(/^[a-z\d]+$/i);

const schema = z.object({
	request: z.string().min(1),
	host: z.string().min(1),
	login: opId,
	account: opId.optional(),
	fields: z.array(field).min(1),
	later: z.array(field).optional(),
	node: z.string().min(1).optional(),
});

export const parseOnePasswordSignin = (
	body: unknown,
): OnePasswordSignin | undefined => schema.safeParse(body).data;
