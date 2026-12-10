import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/casamento")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "o-grande-dia", statusCode: 301 });
  },
});
