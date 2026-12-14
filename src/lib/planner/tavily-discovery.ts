import type {
  KeywordRole,
  PlannerProviderErrorPayload,
  SongDiscoverySuccessPayload,
} from "./types";
import {
  deduplicateAndRankSongs,
  type RawExternalSongHit,
  type ValidatedSongDiscoveryInput,
} from "./validation";

const TAVILY_SEARCH_URL = "https://api.tavily.com/search";
const REQUEST_TIMEOUT_MS = 20_000;
const RESULTS_PER_QUERY = 20;

export interface TavilyAdapterOptions {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export type TavilyAdapterResult =
  | { ok: true; data: SongDiscoverySuccessPayload }
  | { ok: false; status: 502 | 503; error: PlannerProviderErrorPayload };

interface TargetedSearchQuery {
  role: KeywordRole | "passage";
  query: string;
}

function buildTargetedQueries(
  input: ValidatedSongDiscoveryInput
): TargetedSearchQuery[] {
  const coreContext = input.coreMessage
    .split(/\s+/)
    .slice(0, 8)
    .join(" ")
    .trim();

  const { primary, supporting } = input.keywords;

  return [
    {
      role: "passage",
      query: `${input.passageReference} ${coreContext} worship song hymn 찬양`,
    },
    {
      role: "primary",
      query: `"${primary.label}" ${primary.koreanLabel} ${input.passageReference} worship song hymn 찬양`,
    },
    {
      role: "supporting_1",
      query: `"${supporting[0].label}" ${supporting[0].koreanLabel} worship praise song 찬양`,
    },
    {
      role: "supporting_2",
      query: `"${supporting[1].label}" ${supporting[1].koreanLabel} worship praise song 찬양`,
    },
    {
      role: "primary",
      query: `${input.passageReference} ${primary.koreanLabel} CCM 찬송가 찬양`,
    },
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

interface TavilyQueryOutcome {
  ok: boolean;
  status?: number;
  hits: RawExternalSongHit[];
}

async function executeTavilyQuery(
  target: TargetedSearchQuery,
  apiKey: string,
  fetchImpl: typeof fetch
): Promise<TavilyQueryOutcome> {
  let response: Response;
  try {
    response = await fetchImpl(TAVILY_SEARCH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        query: target.query,
        search_depth: "basic",
        max_results: RESULTS_PER_QUERY,
        include_answer: false,
        include_raw_content: false,
        include_images: false,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    return { ok: false, hits: [] };
  }

  if (!response.ok) {
    return { ok: false, status: response.status, hits: [] };
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { ok: false, hits: [] };
  }

  if (!isRecord(body) || !Array.isArray(body.results)) {
    return { ok: false, hits: [] };
  }

  const hits: RawExternalSongHit[] = [];
  for (const item of body.results) {
    if (!isRecord(item)) continue;
    const title = typeof item.title === "string" ? item.title : "";
    const url = typeof item.url === "string" ? item.url : "";
    const content = typeof item.content === "string" ? item.content : "";
    const score = typeof item.score === "number" ? item.score : undefined;

    if (!title.trim() || !url.trim()) continue;

    hits.push({
      queryRole: target.role,
      queryText: target.query,
      title,
      url,
      snippet: content,
      score,
    });
  }

  return { ok: true, hits };
}

export async function runTavilySongDiscovery(
  input: ValidatedSongDiscoveryInput,
  options: TavilyAdapterOptions = {}
): Promise<TavilyAdapterResult> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;

  const apiKey = env.TAVILY_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: {
        ok: false,
        code: "provider_not_configured",
        provider: "tavily",
        message:
          "TAVILY_API_KEY is not configured on the server. Add it to .env.local or deployment environment settings to run live external song discovery, or continue using the local fixture catalog.",
        requiredEnv: ["TAVILY_API_KEY"],
      },
    };
  }

  const queries = buildTargetedQueries(input);
  const outcomes = await Promise.all(
    queries.map((target) => executeTavilyQuery(target, apiKey, fetchImpl))
  );

  const authFailure = outcomes.find(
    (outcome) => outcome.status === 401 || outcome.status === 403
  );
  if (authFailure) {
    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "tavily",
        message:
          "Server Tavily search credentials were rejected by the provider. Please verify TAVILY_API_KEY on the server.",
      },
    };
  }

  const successfulOutcomes = outcomes.filter((outcome) => outcome.ok);
  if (successfulOutcomes.length === 0) {
    const rateLimited = outcomes.some((outcome) => outcome.status === 429);
    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "tavily",
        message: rateLimited
          ? "Tavily search rate limit or quota was reached. Please retry shortly or use the local fixture catalog."
          : "Unable to complete external song discovery via Tavily. Please retry or use the local fixture catalog.",
      },
    };
  }

  const allHits = successfulOutcomes.flatMap((outcome) => outcome.hits);
  const { candidatePool, recommendations } = deduplicateAndRankSongs(
    allHits,
    input
  );

  return {
    ok: true,
    data: {
      ok: true,
      mode: "live",
      catalogSourcePlaceholder:
        "Tavily External Worship Search (Metadata & Links Only · No Lyrics)",
      candidatePoolTargetCount: input.maxCandidates,
      candidatePool,
      recommendations,
      queriesExecuted: successfulOutcomes.length,
    },
  };
}
