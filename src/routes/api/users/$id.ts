import { createFileRoute } from "@tanstack/react-router";
import User from "@/database/user.model";
import handleError from "@/lib/handlers/error";
import { NotFoundError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { UserSchema } from "@/lib/validation";

// app/api/users/[id]/route.ts → src/routes/api/users/$id.ts
// `params` comes in the handler's argument, already resolved (no `await params`).
export const Route = createFileRoute("/api/users/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          await dbConnect();
          const user = await User.findById(params.id);
          if (!user) throw new NotFoundError("User");
          return Response.json({ success: true, data: user }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },

      DELETE: async ({ params }) => {
        try {
          await dbConnect();
          const user = await User.findByIdAndDelete(params.id);
          if (!user) throw new NotFoundError("User");
          return Response.json({ success: true, data: user }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },

      PUT: async ({ request, params }) => {
        try {
          await dbConnect();
          const body = await request.json();
          const validatedData = UserSchema.partial().parse(body);

          const updatedUser = await User.findByIdAndUpdate(params.id, validatedData, { new: true });
          if (!updatedUser) throw new NotFoundError("User");

          return Response.json({ success: true, data: updatedUser }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },
    },
  },
});
