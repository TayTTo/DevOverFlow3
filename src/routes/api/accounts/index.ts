import { createFileRoute } from "@tanstack/react-router";
import Account from "@/database/account.model";
import handleError from "@/lib/handlers/error";
import { ForBiddenError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { AccountSchema } from "@/lib/validation";

// Was app/api/route.ts (served at /api). Moved to /api/accounts, which is
// the URL lib/api.ts already calls.
export const Route = createFileRoute("/api/accounts/")({
  server: {
    handlers: {
      GET: async () => {
        try {
          await dbConnect();
          const accounts = await Account.find();
          return Response.json({ success: true, data: accounts }, { status: 200 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },

      POST: async ({ request }) => {
        try {
          await dbConnect();
          const body = await request.json();
          const validateData = AccountSchema.parse(body);

          const existingAccount = await Account.findOne({
            provider: validateData.provider,
            providerAccountId: validateData.providerAccountId,
          });
          if (existingAccount) {
            throw new ForBiddenError("An account with the same provider already exists");
          }

          const newAccount = await Account.create(validateData);
          return Response.json({ success: true, data: newAccount }, { status: 201 });
        } catch (error) {
          return handleError(error, "api") as APIErrorResponse;
        }
      },
    },
  },
});
