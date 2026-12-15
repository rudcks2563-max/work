import { runGeminiOriginalStudy } from "../../../../lib/planner/gemini-research";
import type { OriginalStudyApiResponse } from "../../../../lib/planner/types";
import { parseOriginalStudyRequest } from "../../../../lib/planner/validation";

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    const errorPayload: OriginalStudyApiResponse = {
      ok: false,
      code: "invalid_request",
      provider: "planner",
      message: "Request body must be valid JSON.",
    };
    return Response.json(errorPayload, { status: 400 });
  }

  const parsed = parseOriginalStudyRequest(rawBody);
  if (!parsed.ok) {
    return Response.json(parsed.error, { status: 400 });
  }

  try {
    const result = await runGeminiOriginalStudy(parsed.value);
    if (!result.ok) {
      return Response.json(result.error, { status: result.status });
    }

    const successPayload: OriginalStudyApiResponse = {
      ok: true,
      mode: "live",
      study: result.data,
    };
    return Response.json(successPayload, { status: 200 });
  } catch {
    const errorPayload: OriginalStudyApiResponse = {
      ok: false,
      code: "upstream_error",
      provider: "gemini",
      message:
        "Unexpected server error while running original-language research. Please retry or use local fixture mode.",
    };
    return Response.json(errorPayload, { status: 502 });
  }
}
