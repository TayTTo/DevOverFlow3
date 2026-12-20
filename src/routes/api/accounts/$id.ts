import { createFileRoute } from "@tanstack/react-router";
import Account from "@/database/account.model";
import handleError from "@/lib/handlers/error";
import { NotFoundError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { AccountSchema } from "@/lib/validation";

export const Route = createFileRoute("/api/accounts/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          await dbConnect();
          const account = await Account.findById(params.id);
          if (!account) throw new NotFoundError("Account");
          return Response.json({ success: true, data: account }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },

      DELETE: async ({ params }) => {
        try {
          await dbConnect();
          const account = await Account.findByIdAndDelete(params.id);
          if (!account) throw new NotFoundError("Account");
          return Response.json({ success: true, data: account }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },

      PUT: async ({ request, params }) => {
        try {
          await dbConnect();
          const body = await request.json();
          const validatedData = AccountSchema.partial().parse(body);

          const updatedAccount = await Account.findByIdAndUpdate(params.id, validatedData, { new: true });
          if (!updatedAccount) throw new NotFoundError("Account");

          return Response.json({ success: true, data: updatedAccount }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },
    },
  },
});
