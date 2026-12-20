import { createFileRoute } from "@tanstack/react-router";
import mongoose from "mongoose";
import slugify from "slugify";
import Account from "@/database/account.model";
import User from "@/database/user.model";
import handleError from "@/lib/handlers/error";
import { ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { SignInWithOAuthSchema } from "@/lib/validation";

// Called by the OAuth sign-in flow (auth.ts → api.auth.oAuthSignIn).
// It stays a server route, not a server function, because it is a public URL
// that something other than your own React code calls.
export const Route = createFileRoute("/api/auth/signin-with-oauth")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { provider, providerAccountId, user } = await request.json();
        await dbConnect();

        const session = await mongoose.startSession();
        session.startTransaction();

        try {
          const validatedData = SignInWithOAuthSchema.safeParse({ provider, providerAccountId, user });
          if (!validatedData.success) {
            throw new ValidationError(validatedData.error.flatten().fieldErrors);
          }

          const { name, username, email, image } = user;
          const slugifiedUsername = slugify(username, { lower: true, strict: true, trim: true });

          let existingUser = await User.findOne({ email }).session(session);
          if (!existingUser) {
            [existingUser] = await User.create(
              [{ name, username: slugifiedUsername, email, image }],
              { session },
            );
          } else {
            const updatedData: { name?: string; image?: string } = {};
            if (existingUser.name !== name) updatedData.name = name;
            if (existingUser.image !== image) updatedData.image = image;

            if (Object.keys(updatedData).length > 0) {
              await User.updateOne({ _id: existingUser._id }, { $set: updatedData }).session(session);
            }
          }

          const existingAccount = await Account.findOne({
            userId: existingUser._id,
            provider,
            providerAccountId,
          }).session(session);
          if (!existingAccount) {
            await Account.create(
              [{ userId: existingUser._id, name, image, provider, providerAccountId }],
              { session },
            );
          }

          await session.commitTransaction();
          return Response.json({ success: true });
        } catch (error: unknown) {
          await session.abortTransaction();
          return handleError(error, "api") as APIErrorResponse;
        } finally {
          await session.endSession();
        }
      },
    },
  },
});
