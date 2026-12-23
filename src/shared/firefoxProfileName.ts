import { z } from "zod";

// why: `firefox -CreateProfile` takes anything after a space as the profile's folder
export const firefoxProfileName = z
	.string()
	.regex(/^\w[\w.-]*$/, "Use letters, digits, dots, dashes and underscores");
