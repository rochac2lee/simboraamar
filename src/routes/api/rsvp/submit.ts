import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/server/http";
import {
  enforceRateLimit,
  getClientIp,
  isSameOriginRequest,
  PublicApiError,
  readStrictJsonObject,
} from "@/server/public-api-security";
import { submitRsvp } from "@/server/rsvp";
import { parseRsvpSubmitBody, RsvpValidationError } from "@/server/rsvp-validation";

const GENERIC_ERROR = "Não foi possível salvar a confirmação. Tente novamente em instantes.";

export const Route = createFileRoute("/api/rsvp/submit")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          if (!isSameOriginRequest(request)) {
            return json({ error: "Solicitação não permitida." }, { status: 403 });
          }

          const rateLimited = enforceRateLimit(`rsvp-submit:${getClientIp(request)}`);
          if (rateLimited) return rateLimited;

          const body = await readStrictJsonObject(request);
          const input = parseRsvpSubmitBody(body);
          await submitRsvp(input);

          return json({ ok: true });
        } catch (error) {
          if (error instanceof PublicApiError || error instanceof RsvpValidationError) {
            return json({ error: error.message }, { status: error.status });
          }
          console.error("rsvp submit failed");
          return json({ error: GENERIC_ERROR }, { status: 500 });
        }
      },
    },
  },
});
