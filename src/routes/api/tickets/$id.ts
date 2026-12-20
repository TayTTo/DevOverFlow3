import { createFileRoute } from "@tanstack/react-router";
import tickets from "@/lib/tickets";

export const Route = createFileRoute("/api/tickets/$id")({
  server: {
    handlers: {
      GET: ({ params }) => {
        const ticket = tickets.find((ticket) => ticket.id === Number(params.id));
        if (!ticket) return Response.json({ error: "Ticket not found" }, { status: 404 });
        return Response.json(ticket);
      },

      PUT: async ({ request, params }) => {
        const { name, status, type } = await request.json();
        const ticket = tickets.find((ticket) => ticket.id === Number(params.id));
        if (!ticket) return Response.json({ error: "Ticket not found" }, { status: 404 });

        if (name) ticket.name = name;
        if (status) ticket.status = status;
        if (type) ticket.type = type;
        return Response.json(ticket);
      },

      DELETE: ({ params }) => {
        const parsedId = Number(params.id);
        if (Number.isNaN(parsedId)) {
          return Response.json({ error: "Ticket id must be a number" }, { status: 400 });
        }

        const ticket = tickets.find((ticket) => ticket.id === parsedId);
        if (!ticket) return Response.json({ error: "Ticket not found" }, { status: 404 });

        tickets.splice(tickets.indexOf(ticket), 1);
        return Response.json(ticket);
      },
    },
  },
});
