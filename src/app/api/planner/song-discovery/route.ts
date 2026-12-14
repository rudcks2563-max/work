import { runTavilySongDiscovery } from "../../../../lib/planner/tavily-discovery";
import type { SongDiscoveryApiResponse } from "../../../../lib/planner/types";
import { parseSongDiscoveryRequest } from "../../../../lib/planner/validation";

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    const errorPayload: SongDiscoveryApiResponse = {
      ok: false,
      code: "invalid_request",
      provider: "planner",
      message: "Request body must be valid JSON.",
    };
    return Response.json(errorPayload, { status: 400 });
  }

  const parsed = parseSongDiscoveryRequest(rawBody);
  if (!parsed.ok) {
    return Response.json(parsed.error, { status: 400 });
  }

  try {
    const result = await runTavilySongDiscovery(parsed.value);
    if (!result.ok) {
      return Response.json(result.error, { status: result.status });
    }

    return Response.json(result.data, { status: 200 });
  } catch {
    const errorPayload: SongDiscoveryApiResponse = {
      ok: false,
      code: "upstream_error",
      provider: "tavily",
      message:
        "Unexpected server error while discovering worship songs. Please retry or use local fixture mode.",
    };
    return Response.json(errorPayload, { status: 502 });
  }
}
