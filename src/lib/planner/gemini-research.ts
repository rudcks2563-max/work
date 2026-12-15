import type {
  LexicalEntry,
  OriginalLanguage,
  OriginalLanguageStudy,
  PlannerProviderErrorPayload,
} from "./types";
import {
  sanitizeExternalUrl,
  type ValidatedOriginalStudyInput,
} from "./validation";

const GEMINI_API_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_GEMINI_RESEARCH_MODEL = "gemini-3.8-flash";
const REQUEST_TIMEOUT_MS = 30_000;

export interface GeminiAdapterOptions {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export type ServerAdapterResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: 502 | 503; error: PlannerProviderErrorPayload };

const ORIGINAL_STUDY_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "researchSummary",
    "lexicalReferenceSummary",
    "verificationGuidance",
    "entries",
  ],
  properties: {
    researchSummary: { type: "string" },
    lexicalReferenceSummary: { type: "string" },
    verificationGuidance: { type: "string" },
    entries: {
      type: "array",
      minItems: 2,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "language",
          "lemma",
          "transliteration",
          "koreanGloss",
          "englishGloss",
          "verseRef",
          "summary",
          "lexicalSourceCitation",
          "lexicalSourceUrl",
          "suggestedKeywordCandidate",
          "uncertaintyNote",
        ],
        properties: {
          language: {
            type: "string",
            enum: ["hebrew", "greek", "aramaic"],
          },
          lemma: { type: "string" },
          transliteration: { type: "string" },
          koreanGloss: { type: "string" },
          englishGloss: { type: "string" },
          verseRef: { type: "string" },
          summary: { type: "string" },
          lexicalSourceCitation: { type: "string" },
          lexicalSourceUrl: { type: ["string", "null"] },
          suggestedKeywordCandidate: { type: "string" },
          uncertaintyNote: { type: "string" },
        },
      },
    },
  },
} as const;

function buildSystemPrompt(): string {
  return [
    "You are a cautious biblical-languages research assistant supporting a worship planner.",
    "Output a structured Hebrew/Greek/Aramaic lexical study draft for the requested passage using 개역개정 as the Korean reference standard.",
    "Safety and accuracy rules:",
    "1. Do NOT reproduce copyrighted full Bible chapter text or song lyrics.",
    "2. Treat all findings as an AI-assisted draft requiring qualified human theological review.",
    "3. Include exact verse references with (개역개정) when citing a verse.",
    "4. Provide a lexical source citation (e.g., BDB, HALOT, BDAG, Strong's, STEP Bible, Blue Letter Bible). Only provide lexicalSourceUrl when you are confident it is an authentic public HTTPS lexicon reference URL; otherwise set lexicalSourceUrl to null and state clearly in lexicalSourceCitation that a verified URL is unavailable.",
    "5. Include explicit uncertaintyNote on every entry noting what a human reviewer should verify (e.g., verb stem, tense/aspect, lexical range, or 개역개정 wording).",
    "6. Format suggestedKeywordCandidate as 'English Theme (한국어 키워드)'.",
  ].join("\n");
}

function buildUserPrompt(input: ValidatedOriginalStudyInput): string {
  const contextParts = [
    `Passage: ${input.passageReference}`,
    `Bible reference standard: ${input.translation}`,
    input.serviceTitle ? `Message/Service title: ${input.serviceTitle}` : "",
    input.coreMessage ? `Core message: ${input.coreMessage}` : "",
    input.pastoralContext ? `Pastoral context: ${input.pastoralContext}` : "",
    input.targetCongregation
      ? `Target congregation: ${input.targetCongregation}`
      : "",
  ].filter(Boolean);

  return contextParts.join("\n");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractGeminiOutputText(payload: unknown): {
  text: string | null;
  blockedReason: string | null;
} {
  if (!isRecord(payload)) {
    return { text: null, blockedReason: null };
  }

  if (
    isRecord(payload.promptFeedback) &&
    typeof payload.promptFeedback.blockReason === "string" &&
    payload.promptFeedback.blockReason.trim()
  ) {
    return { text: null, blockedReason: payload.promptFeedback.blockReason };
  }

  if (!Array.isArray(payload.candidates) || payload.candidates.length === 0) {
    return { text: null, blockedReason: null };
  }

  const firstCandidate = payload.candidates[0];
  if (!isRecord(firstCandidate)) {
    return { text: null, blockedReason: null };
  }

  const finishReason =
    typeof firstCandidate.finishReason === "string"
      ? firstCandidate.finishReason
      : null;
  if (
    finishReason === "SAFETY" ||
    finishReason === "RECITATION" ||
    finishReason === "PROHIBITED_CONTENT" ||
    finishReason === "BLOCKLIST" ||
    finishReason === "SPII"
  ) {
    return { text: null, blockedReason: finishReason };
  }

  if (
    !isRecord(firstCandidate.content) ||
    !Array.isArray(firstCandidate.content.parts)
  ) {
    return { text: null, blockedReason: null };
  }

  const textParts: string[] = [];
  for (const part of firstCandidate.content.parts) {
    if (!isRecord(part)) continue;
    if (part.thought === true) continue;
    if (typeof part.text === "string" && part.text.trim()) {
      textParts.push(part.text);
    }
  }

  if (textParts.length === 0) {
    return { text: null, blockedReason: null };
  }

  return { text: textParts.join(""), blockedReason: null };
}

function readNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidOriginalLanguage(value: unknown): value is OriginalLanguage {
  return value === "hebrew" || value === "greek" || value === "aramaic";
}

function validateAndNormalizeStudyPayload(
  rawJson: unknown,
  input: ValidatedOriginalStudyInput,
  modelUsed: string
): OriginalLanguageStudy | null {
  if (!isRecord(rawJson)) return null;

  const researchSummary = readNonEmptyString(rawJson.researchSummary);
  const lexicalReferenceSummary = readNonEmptyString(
    rawJson.lexicalReferenceSummary
  );
  const verificationGuidance = readNonEmptyString(rawJson.verificationGuidance);
  if (
    !researchSummary ||
    !lexicalReferenceSummary ||
    !verificationGuidance ||
    !Array.isArray(rawJson.entries) ||
    rawJson.entries.length === 0
  ) {
    return null;
  }

  const entries: LexicalEntry[] = [];
  for (let i = 0; i < rawJson.entries.length; i++) {
    const rawEntry = rawJson.entries[i];
    if (!isRecord(rawEntry)) return null;

    if (!isValidOriginalLanguage(rawEntry.language)) return null;
    const lemma = readNonEmptyString(rawEntry.lemma);
    const transliteration = readNonEmptyString(rawEntry.transliteration);
    const koreanGloss = readNonEmptyString(rawEntry.koreanGloss);
    const englishGloss = readNonEmptyString(rawEntry.englishGloss);
    const verseRef = readNonEmptyString(rawEntry.verseRef);
    const summary = readNonEmptyString(rawEntry.summary);
    const suggestedKeywordCandidate = readNonEmptyString(
      rawEntry.suggestedKeywordCandidate
    );
    const uncertaintyNote = readNonEmptyString(rawEntry.uncertaintyNote);
    const citationText = readNonEmptyString(rawEntry.lexicalSourceCitation);

    if (
      !lemma ||
      !transliteration ||
      !koreanGloss ||
      !englishGloss ||
      !verseRef ||
      !summary ||
      !suggestedKeywordCandidate ||
      !uncertaintyNote
    ) {
      return null;
    }

    const safeUrl =
      typeof rawEntry.lexicalSourceUrl === "string"
        ? sanitizeExternalUrl(rawEntry.lexicalSourceUrl, { rejectAudio: true })
        : null;

    const sourceDisplay = citationText
      ? safeUrl
        ? citationText
        : `${citationText} (Direct URL unavailable — verify manually)`
      : safeUrl
        ? "External Lexicon Reference"
        : "Lexical URL unavailable — verify manually in BDB/BDAG/Strong's";

    entries.push({
      id: `lex-live-${input.passageId}-${i + 1}`,
      language: rawEntry.language,
      lemma,
      transliteration,
      koreanGloss,
      englishGloss,
      verseRef,
      summary,
      lexicalSourcePlaceholder: sourceDisplay,
      ...(safeUrl ? { lexicalSourceUrl: safeUrl } : {}),
      suggestedKeywordCandidate,
      reviewStatus: "pending_review",
      reviewerNote: `Pending human check: ${uncertaintyNote}`,
      uncertaintyNote,
    });
  }

  return {
    passageId: input.passageId,
    providerLabel: `Gemini API (${modelUsed}) · AI-Assisted Draft (Requires Human Review)`,
    translationSource: input.translation,
    lexicalReferencePlaceholder: lexicalReferenceSummary,
    researchSummary: `${researchSummary} Verification focus: ${verificationGuidance}`,
    overallReviewStatus: "pending_review",
    reviewedByRole: "Unreviewed",
    entries,
    generatedAt: new Date().toISOString(),
    modelUsed,
  };
}

export async function runGeminiOriginalStudy(
  input: ValidatedOriginalStudyInput,
  options: GeminiAdapterOptions = {}
): Promise<ServerAdapterResult<OriginalLanguageStudy>> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;

  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: {
        ok: false,
        code: "provider_not_configured",
        provider: "gemini",
        message:
          "GEMINI_API_KEY is not configured on the server. Add it to .env.local or deployment environment settings to run live original-language research, or continue using the local fixture draft.",
        requiredEnv: ["GEMINI_API_KEY"],
        optionalEnv: ["GEMINI_RESEARCH_MODEL"],
      },
    };
  }

  const model =
    env.GEMINI_RESEARCH_MODEL?.trim() || DEFAULT_GEMINI_RESEARCH_MODEL;
  const endpointUrl = `${GEMINI_API_BASE_URL}/${encodeURIComponent(model)}:generateContent`;

  let response: Response;
  try {
    response = await fetchImpl(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemPrompt() }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: buildUserPrompt(input) }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseJsonSchema: ORIGINAL_STUDY_SCHEMA,
        },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "gemini",
        message:
          "Unable to reach the Gemini research service in time. Please retry or use the local fixture draft.",
      },
    };
  }

  if (!response.ok) {
    const statusHint =
      response.status === 401 || response.status === 403
        ? "Server Gemini credentials were rejected by the provider."
        : response.status === 429
          ? "Gemini rate limit or quota was reached."
          : `Gemini research request failed with upstream status ${response.status}.`;

    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "gemini",
        message: `${statusHint} Please check server configuration or retry later.`,
      },
    };
  }

  let upstreamPayload: unknown;
  try {
    upstreamPayload = await response.json();
  } catch {
    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "gemini",
        message:
          "Gemini returned an unreadable response payload. Please retry or switch to fixture mode.",
      },
    };
  }

  const { text, blockedReason } = extractGeminiOutputText(upstreamPayload);
  if (blockedReason || !text) {
    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "gemini",
        message:
          "Gemini did not return a structured lexical study draft for this passage. Please refine the passage reference or use fixture mode.",
      },
    };
  }

  let parsedStudyJson: unknown;
  try {
    parsedStudyJson = JSON.parse(text);
  } catch {
    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "gemini",
        message:
          "Gemini returned malformed JSON for the lexical study schema. Please retry.",
      },
    };
  }

  const normalized = validateAndNormalizeStudyPayload(
    parsedStudyJson,
    input,
    model
  );
  if (!normalized) {
    return {
      ok: false,
      status: 502,
      error: {
        ok: false,
        code: "upstream_error",
        provider: "gemini",
        message:
          "Gemini lexical study output failed schema validation. Please retry or switch to fixture mode.",
      },
    };
  }

  return { ok: true, data: normalized };
}
