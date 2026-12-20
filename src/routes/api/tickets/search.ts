import { createFileRoute } from "@tanstack/react-router";
import tickets from "@/lib/tickets";

export const Route = createFileRoute("/api/tickets/search")({
  server: {
    handlers: {
      GET: ({ request }) => {
        // request.nextUrl.searchParams → new URL(request.url).searchParams
        const query = new URL(request.url).searchParams.get("query");
        if (!query) return Response.json([]);

        const filteredTickets = tickets.filter((ticket) =>
          ticket.name.toLowerCase().includes(query.toLowerCase()),
        );
        return Response.json(filteredTickets);
      },
    },
  },
});
