// Shared helper for server functions: validate input, (later) check auth, connect to the DB.
// No "use server" here: it is a plain helper, only imported by server-only code.

import { ZodError, ZodSchema } from "zod";
import { UnauthorizedError, ValidationError } from "../http-errors";
import dbConnect from "../mongoose";

type ActionOptions<T> = {
	params?: T;
	schema?: ZodSchema<T>;
	authorize?: boolean;
};

async function action<T>({
	params,
	schema,
	authorize = false,
}: ActionOptions<T>) {
	if (schema && params) {
		try {
			schema.parse(params);
		} catch (error) {
			if (error instanceof ZodError) {
				return new ValidationError(
					error.flatten().fieldErrors as Record<string, string[]>,
				);
			}
			return new Error("Schema validation failed");
		}
	}

	// TODO(step 07 auth): read the logged-in session here. Until then, any
	// action that requires a user is rejected.
	const session = null;
	if (authorize) {
		return new UnauthorizedError();
	}
	await dbConnect();
	return { params, session };
}

export default action;
