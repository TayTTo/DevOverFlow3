import { createFileRoute } from "@tanstack/react-router";
import Account from "@/database/account.model";
import handleError from "@/lib/handlers/error";
import { NotFoundError, ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { AccountSchema } from "@/lib/validation";

export const Route = createFileRoute("/api/accounts/provider")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { providerAccountId } = await request.json();
          const validatedData = AccountSchema.partial().safeParse({ providerAccountId });
          if (!validatedData.success) {
            throw new ValidationError(validatedData.error.flatten().fieldErrors);
          }

          await dbConnect();
          const account = await Account.findOne({ providerAccountId });
          if (!account) throw new NotFoundError("Account");

          return Response.json({ success: true, data: account }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },
    },
  },
});
