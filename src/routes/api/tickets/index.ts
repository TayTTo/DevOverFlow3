import { createFileRoute } from "@tanstack/react-router";
import tickets from "@/lib/tickets";

export const Route = createFileRoute("/api/tickets/")({
  server: {
    handlers: {
      GET: () => {
        // new NextResponse(body, init) → new Response(body, init)
        return new Response(JSON.stringify(tickets, null, 2), {
          headers: { "Content-Type": "application/json" },
        });
      },

      POST: async ({ request }) => {
        const { name, status, type } = await request.json();
        const newTicket = { id: tickets.length + 1, name, status, type };
        tickets.push(newTicket);
        return Response.json(newTicket);
      },
    },
  },
});
