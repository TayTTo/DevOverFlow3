import { createServerFn } from "@tanstack/react-start";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import Account from "@/database/account.model";
import User from "@/database/user.model";
import action from "../handlers/action";
import handleError from "../handlers/error";
import { NotFoundError } from "../http-errors";
import { signInSchema, signUpSchema } from "../validation";

// PATTERN: server function = Next.js "use server" action.
// The handler body only ever runs on the server (so mongoose/bcrypt are safe here).
// In the browser, calling signUpWithCredentials({ data }) becomes a fetch to the
// server, and the handler's return value comes back as the result.
//
// .validator() declares the input type. Real validation (zod) still happens in action().

export const signUpWithCredentials = createServerFn({ method: "POST" })
  .validator((data: AuthCredentials) => data)
  .handler(async ({ data: params }): Promise<ActionResponse> => {
    const validationResult = await action({ params, schema: signUpSchema });
    if (validationResult instanceof Error) {
      return handleError(validationResult) as ErrorResponse;
    }

    const { name, username, email, password } = validationResult.params!;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const existingUser = await User.findOne({ email }).session(session);
      if (existingUser) throw new Error("User already exists");

      const existingUsername = await User.findOne({ username }).session(session);
      if (existingUsername) throw new Error("Username already exist");

      const hashedPassword = await bcrypt.hash(password, 12);

      const [newUser] = await User.create([{ username, name, email }], { session });
      await Account.create(
        [
          {
            userId: newUser._id,
            name,
            provider: "credentials",
            providerAccountId: email,
            password: hashedPassword,
          },
        ],
        { session },
      );

      await session.commitTransaction();
      // TODO(step 07 auth): start a login session (cookie) here.
      return { success: true };
    } catch (error) {
      await session.abortTransaction();
      return handleError(error) as ErrorResponse;
    } finally {
      await session.endSession();
    }
  });

export const signInWithCredentials = createServerFn({ method: "POST" })
  .validator((data: Pick<AuthCredentials, "email" | "password">) => data)
  .handler(async ({ data: params }): Promise<ActionResponse> => {
    const validationResult = await action({ params, schema: signInSchema });
    if (validationResult instanceof Error) {
      return handleError(validationResult) as ErrorResponse;
    }

    const { email, password } = validationResult.params!;

    try {
      const existingUser = await User.findOne({ email });
      if (!existingUser) throw new NotFoundError("User");

      const existingAccount = await Account.findOne({
        provider: "credentials",
        providerAccountId: email,
      });
      if (!existingAccount) throw new NotFoundError("Account");

      const passwordMatch = await bcrypt.compare(password, existingAccount.password);
      if (!passwordMatch) throw new Error("Password does not match");

      // TODO(step 07 auth): start a login session (cookie) here.
      return { success: true };
    } catch (error) {
      return handleError(error) as ErrorResponse;
    }
  });
