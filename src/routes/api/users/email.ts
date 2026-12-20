import { createFileRoute } from "@tanstack/react-router";
import User from "@/database/user.model";
import handleError from "@/lib/handlers/error";
import { NotFoundError, ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { UserSchema } from "@/lib/validation";

// A static segment ("email") wins over $id, so /api/users/email lands here.
export const Route = createFileRoute("/api/users/email")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { email } = await request.json();
          const validatedData = UserSchema.partial().safeParse({ email });
          if (!validatedData.success) {
            throw new ValidationError(validatedData.error.flatten().fieldErrors);
          }

          await dbConnect();
          const user = await User.findOne({ email });
          if (!user) throw new NotFoundError("User");

          return Response.json({ success: true, data: user }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },
    },
  },
});
