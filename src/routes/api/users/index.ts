import { createFileRoute } from "@tanstack/react-router";
import User from "@/database/user.model";
import handleError from "@/lib/handlers/error";
import { ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { UserSchema } from "@/lib/validation";

// PATTERN: server route = Next.js app/api/**/route.ts.
// Same file-based URL rules as pages (this file → /api/users), but instead of
// a `component` it has `server.handlers`, one function per HTTP method.
// Each handler gets a web-standard Request and returns a web-standard Response.
export const Route = createFileRoute("/api/users/")({
  server: {
    handlers: {
      GET: async () => {
        try {
          await dbConnect();
          const users = await User.find();
          return Response.json({ success: true, data: users }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },

      POST: async ({ request }) => {
        try {
          await dbConnect();
          const body = await request.json();

          const validateData = UserSchema.safeParse(body);
          if (!validateData.success) {
            throw new ValidationError(validateData.error.flatten().fieldErrors);
          }

          const { email, username } = validateData.data;
          const existingUser = await User.findOne({ email });
          if (existingUser) throw new Error("User already exists");

          const existingUsername = await User.findOne({ username });
          if (existingUsername) throw new Error("Username already exists");

          const newUser = await User.create(validateData.data);
          return Response.json({ success: true, data: newUser }, { status: 201 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },
    },
  },
});
