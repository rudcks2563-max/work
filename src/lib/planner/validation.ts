import { PLANNER_POLICY } from "./providers";
import type {
  BibleTranslationCode,
  KeywordRole,
  KeywordStructure,
  PlannerKeyword,
  PlannerProviderErrorPayload,
  RecommendedSong,
  SongCandidate,
} from "./types";

const MAX_PASSAGE_LENGTH = 240;
const MAX_CONTEXT_LENGTH = 1200;
const MAX_KEYWORD_LENGTH = 120;
const AUDIO_EXTENSION_RE = /\.(mp3|wav|m4a|aac|flac|ogg|opus|wma)(?:$|\?)/i;

export interface ValidatedOriginalStudyInput {
  passageId: string;
  passageReference: string;
  translation: BibleTranslationCode;
  serviceTitle: string;
  coreMessage: string;
  pastoralContext: string;
  targetCongregation: string;
}

export interface ValidatedSongDiscoveryInput {
  passageId: string;
  passageReference: string;
  coreMessage: string;
  keywords: KeywordStructure;
  maxCandidates: number;
  topPerKeyword: number;
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: PlannerProviderErrorPayload };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readTrimmedString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.slice(0, maxLength);
}

function makeInvalidRequestError(
  message: string
): ValidationResult<never> {
  return {
    ok: false,
    error: {
      ok: false,
      code: "invalid_request",
      provider: "planner",
      message,
    },
  };
}

export function slugifyPassageId(reference: string): string {
  const ascii = reference
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii ? ascii.slice(0, 48) : "custom-passage";
}

export function parseOriginalStudyRequest(
  raw: unknown
): ValidationResult<ValidatedOriginalStudyInput> {
  if (!isRecord(raw)) {
    return makeInvalidRequestError("Request body must be a JSON object.");
  }

  const passageObj = isRecord(raw.passage) ? raw.passage : null;
  const rawReference =
    typeof raw.passage === "string"
      ? raw.passage
      : passageObj?.reference ?? raw.passageReference;

  const passageReference = readTrimmedString(rawReference, MAX_PASSAGE_LENGTH);
  if (!passageReference) {
    return makeInvalidRequestError(
      "A non-empty Bible passage reference is required (e.g., 시편 23:1–6)."
    );
  }

  const rawTranslation =
    raw.translation ?? passageObj?.translation ?? PLANNER_POLICY.defaultBibleTranslation;
  if (typeof rawTranslation !== "string" || rawTranslation.trim() !== "개역개정") {
    return makeInvalidRequestError(
      "Unsupported Bible translation. Only '개역개정' is supported in this planner."
    );
  }

  const rawContextObj = isRecord(raw.context) ? raw.context : null;
  const contextString =
    typeof raw.context === "string"
      ? readTrimmedString(raw.context, MAX_CONTEXT_LENGTH) ?? ""
      : "";

  const serviceTitle =
    readTrimmedString(
      passageObj?.serviceTitle ?? raw.serviceTitle ?? rawContextObj?.serviceTitle,
      200
    ) ?? "";
  const coreMessage =
    readTrimmedString(
      passageObj?.coreMessage ??
        raw.coreMessage ??
        rawContextObj?.coreMessage ??
        contextString,
      MAX_CONTEXT_LENGTH
    ) ?? "";
  const pastoralContext =
    readTrimmedString(
      passageObj?.pastoralContext ??
        raw.pastoralContext ??
        rawContextObj?.pastoralContext,
      MAX_CONTEXT_LENGTH
    ) ?? "";
  const targetCongregation =
    readTrimmedString(
      passageObj?.targetCongregation ??
        raw.targetCongregation ??
        rawContextObj?.targetCongregation,
      160
    ) ?? "";

  const passageId =
    readTrimmedString(passageObj?.id ?? raw.passageId, 80) ||
    slugifyPassageId(passageReference);

  return {
    ok: true,
    value: {
      passageId,
      passageReference,
      translation: "개역개정",
      serviceTitle,
      coreMessage,
      pastoralContext,
      targetCongregation,
    },
  };
}

function parseKeyword(
  raw: unknown,
  role: KeywordRole
): PlannerKeyword | null {
  if (!isRecord(raw)) return null;
  const label = readTrimmedString(raw.label, MAX_KEYWORD_LENGTH) ?? "";
  const koreanLabel =
    readTrimmedString(raw.koreanLabel, MAX_KEYWORD_LENGTH) ?? "";
  if (!label && !koreanLabel) {
    return null;
  }

  const rationale = readTrimmedString(raw.rationale, 500) ?? "";
  const linkedLexicalIds = Array.isArray(raw.linkedLexicalIds)
    ? raw.linkedLexicalIds
        .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
        .slice(0, 12)
    : [];

  return {
    role,
    label: label || koreanLabel,
    koreanLabel: koreanLabel || label,
    rationale,
    linkedLexicalIds,
  };
}

export function parseSongDiscoveryRequest(
  raw: unknown
): ValidationResult<ValidatedSongDiscoveryInput> {
  if (!isRecord(raw)) {
    return makeInvalidRequestError("Request body must be a JSON object.");
  }

  const passageObj = isRecord(raw.passage) ? raw.passage : null;
  const rawReference =
    typeof raw.passage === "string"
      ? raw.passage
      : raw.passageReference ?? passageObj?.reference;

  const passageReference = readTrimmedString(rawReference, MAX_PASSAGE_LENGTH);
  if (!passageReference) {
    return makeInvalidRequestError(
      "A non-empty passageReference is required for song discovery."
    );
  }

  if (!isRecord(raw.keywords)) {
    return makeInvalidRequestError(
      "keywords must be an object with 1 primary keyword and 2 supporting keywords."
    );
  }

  const primary = parseKeyword(raw.keywords.primary, "primary");
  if (!primary) {
    return makeInvalidRequestError(
      "Primary keyword must include a non-empty label or Korean label."
    );
  }

  if (
    !Array.isArray(raw.keywords.supporting) ||
    raw.keywords.supporting.length !== 2
  ) {
    return makeInvalidRequestError(
      "Exactly 2 supporting keywords are required."
    );
  }

  const supporting1 = parseKeyword(raw.keywords.supporting[0], "supporting_1");
  const supporting2 = parseKeyword(raw.keywords.supporting[1], "supporting_2");
  if (!supporting1 || !supporting2) {
    return makeInvalidRequestError(
      "Both supporting keywords must include a non-empty label or Korean label."
    );
  }

  const rawMax = raw.maxCandidates;
  let maxCandidates: number = PLANNER_POLICY.candidatePoolTargetCount;
  if (rawMax !== undefined) {
    if (
      typeof rawMax !== "number" ||
      !Number.isInteger(rawMax) ||
      rawMax < 1 ||
      rawMax > PLANNER_POLICY.candidatePoolTargetCount
    ) {
      return makeInvalidRequestError(
        `maxCandidates must be an integer between 1 and ${PLANNER_POLICY.candidatePoolTargetCount}.`
      );
    }
    maxCandidates = rawMax;
  }

  const rawTop = raw.topPerKeyword;
  let topPerKeyword: number = PLANNER_POLICY.topRecommendationsPerKeyword;
  if (rawTop !== undefined) {
    if (
      typeof rawTop !== "number" ||
      !Number.isInteger(rawTop) ||
      rawTop < 1 ||
      rawTop > PLANNER_POLICY.topRecommendationsPerKeyword
    ) {
      return makeInvalidRequestError(
        `topPerKeyword must be an integer between 1 and ${PLANNER_POLICY.topRecommendationsPerKeyword}.`
      );
    }
    topPerKeyword = rawTop;
  }

  const passageId =
    readTrimmedString(raw.passageId ?? passageObj?.id, 80) ||
    slugifyPassageId(passageReference);
  const coreMessage =
    readTrimmedString(
      raw.coreMessage ?? passageObj?.coreMessage,
      MAX_CONTEXT_LENGTH
    ) ?? "";

  return {
    ok: true,
    value: {
      passageId,
      passageReference,
      coreMessage,
      keywords: {
        primary,
        supporting: [supporting1, supporting2],
      },
      maxCandidates,
      topPerKeyword,
    },
  };
}

export function sanitizeExternalUrl(
  rawUrl: string,
  options: { rejectAudio?: boolean } = {}
): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (
      options.rejectAudio &&
      (AUDIO_EXTENSION_RE.test(parsed.pathname) ||
        AUDIO_EXTENSION_RE.test(parsed.search) ||
        /\/audio\//i.test(parsed.pathname))
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

const TRACKING_PARAMS = new Set([
  "fbclid",
  "gclid",
  "mc_cid",
  "mc_eid",
  "si",
  "feature",
  "ab_channel",
  "ref",
  "source",
]);

export function canonicalizeSongUrl(rawUrl: string): string {
  const safe = sanitizeExternalUrl(rawUrl, { rejectAudio: true });
  if (!safe) return "";
  const parsed = new URL(safe);
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const pathname =
    parsed.pathname.length > 1
      ? parsed.pathname.replace(/\/+$/, "")
      : parsed.pathname;

  const keptParams: Array<[string, string]> = [];
  parsed.searchParams.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower.startsWith("utm_") || TRACKING_PARAMS.has(lower)) {
      return;
    }
    keptParams.push([key, value]);
  });
  keptParams.sort((a, b) => a[0].localeCompare(b[0]));

  const query = new URLSearchParams(keptParams).toString();
  return `https://${host}${pathname}${query ? `?${query}` : ""}`;
}

export function normalizeSongTitleArtistKey(
  title: string,
  artist: string
): string {
  const cleanTitle = title
    .toLowerCase()
    .replace(/\([^)]*(official|live|lyric|lyrics|audio|video|ver\.?|version|가사|악보)[^)]*\)/gi, "")
    .replace(/\[[^\]]*(official|live|lyric|lyrics|audio|video|가사|악보)[^\]]*\]/gi, "")
    .replace(/\b(lyrics|chords|official video|lyric video|가사|악보|찬양)\b/gi, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

  const cleanArtist = artist
    .toLowerCase()
    .replace(/\b(catalog ref|external catalog|youtube|hymnary|ccli)\b/gi, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

  return `${cleanTitle}::${cleanArtist}`;
}

const LYRIC_SECTION_MARKER_RE =
  /(\[(?:verse|chorus|bridge|pre-chorus|intro|outro|refrain|tag|hook)[^\]]*\]|(?:^|\s)(?:verse\s*\d+|chorus|bridge|pre-chorus|refrain|[1-4]절|후렴)\s*:|[♪♫])/i;

export function containsLyricsMarkers(text: string): boolean {
  if (!text) return false;
  if (LYRIC_SECTION_MARKER_RE.test(text)) {
    return true;
  }
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length >= 3 && lines.every((line) => line.length < 70)) {
    return true;
  }
  const slashSegments = text.split(/\s+\/\s+/);
  if (slashSegments.length >= 4) {
    return true;
  }
  return false;
}

export function sanitizeSongMetadataText(
  rawText: string,
  fallbackSummary: string
): string {
  const stripped = rawText
    .replace(/<[^>]+>/g, " ")
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!stripped || containsLyricsMarkers(rawText) || containsLyricsMarkers(stripped)) {
    return fallbackSummary;
  }

  // Remove quoted multi-word lyric-like spans while keeping short title/reference phrases.
  const withoutLongQuotes = stripped
    .replace(/["“][^"”]{45,}["”]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!withoutLongQuotes || withoutLongQuotes.length < 18) {
    return fallbackSummary;
  }

  if (withoutLongQuotes.length <= 180) {
    return withoutLongQuotes;
  }
  return `${withoutLongQuotes.slice(0, 177).trimEnd()}...`;
}

export interface RawExternalSongHit {
  queryRole: KeywordRole | "passage";
  queryText: string;
  title: string;
  url: string;
  snippet: string;
  score?: number;
}

const CATALOG_SUFFIX_RE =
  /\s*(?:-|\||::|—)\s*(?:youtube|hymnary\.org|praisecharts|ccli|songselect|multitracks|worshiptogether|spotify|apple music|bugs|melon|genie).*$/i;

const NOISE_TAG_RE =
  /\s*(?:\[(?:official|lyric|lyrics|audio|mv|live|chords|악보|가사)[^\]]*\]|\((?:official(?:\s+(?:music|lyric))?\s*video|lyric\s*video|lyrics|chords|audio|가사|악보)\))/gi;

function extractSongTitleAndArtist(
  rawTitle: string,
  sourceDomain: string
): { title: string; artist: string } {
  const withoutDomainSuffix = rawTitle
    .replace(CATALOG_SUFFIX_RE, "")
    .replace(NOISE_TAG_RE, "")
    .replace(/\s+/g, " ")
    .trim();

  const byMatch = withoutDomainSuffix.match(/^(.+?)\s+by\s+(.+)$/i);
  if (byMatch && byMatch[1].trim().length >= 2 && byMatch[2].trim().length >= 2) {
    return {
      title: byMatch[1].trim(),
      artist: byMatch[2].trim(),
    };
  }

  const dashParts = withoutDomainSuffix.split(/\s+[-–—|]\s+/);
  if (dashParts.length >= 2) {
    const first = dashParts[0].trim();
    const second = dashParts[1].trim();
    if (first.length >= 2 && second.length >= 2) {
      return {
        title: first,
        artist: second,
      };
    }
  }

  return {
    title: withoutDomainSuffix || "Worship Song Reference",
    artist: sourceDomain ? `${sourceDomain} Catalog` : "External Worship Catalog",
  };
}

function getDomainBonus(domain: string): number {
  if (domain.includes("hymnary.org")) return 18;
  if (domain.includes("ccli.com") || domain.includes("songselect")) return 18;
  if (domain.includes("praisecharts.com") || domain.includes("multitracks.com")) return 16;
  if (domain.includes("worshiptogether.com")) return 14;
  if (domain.includes("youtube.com") || domain.includes("youtu.be")) return 10;
  return 6;
}

function extractTokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2);
}

function scoreCandidateForKeyword(
  candidateText: string,
  keyword: PlannerKeyword,
  passageTokens: string[],
  matchedByRoleQuery: boolean,
  matchedByPassageQuery: boolean,
  baseScore: number,
  domainBonus: number
): { score: number; matchedTokens: string[] } {
  const keywordTokens = Array.from(
    new Set([
      ...extractTokens(keyword.label),
      ...extractTokens(keyword.koreanLabel),
    ])
  );

  const matchedTokens = keywordTokens.filter((token) =>
    candidateText.includes(token)
  );
  const passageOverlap = passageTokens.filter((token) =>
    candidateText.includes(token)
  );

  let score = Math.round(Math.min(Math.max(baseScore, 0), 1) * 30) + domainBonus;
  if (matchedByRoleQuery) score += 28;
  if (matchedByPassageQuery) score += 12;
  score += Math.min(matchedTokens.length * 14, 34);
  score += Math.min(passageOverlap.length * 6, 18);

  return { score, matchedTokens };
}

interface InternalPoolRecord {
  canonicalUrl: string;
  titleArtistKey: string;
  title: string;
  artist: string;
  externalUrl: string;
  sourceTitle: string;
  sourceDomain: string;
  themeSummary: string;
  rawScore: number;
  queryRoles: Set<KeywordRole | "passage">;
}

export function deduplicateAndRankSongs(
  hits: RawExternalSongHit[],
  input: ValidatedSongDiscoveryInput
): {
  candidatePool: SongCandidate[];
  recommendations: RecommendedSong[];
} {
  const records: InternalPoolRecord[] = [];
  const byCanonicalUrl = new Map<string, InternalPoolRecord>();
  const byTitleArtist = new Map<string, InternalPoolRecord>();

  for (const hit of hits) {
    const safeUrl = sanitizeExternalUrl(hit.url, { rejectAudio: true });
    if (!safeUrl) continue;

    const canonicalUrl = canonicalizeSongUrl(safeUrl);
    if (!canonicalUrl) continue;

    const parsedUrl = new URL(safeUrl);
    const sourceDomain = parsedUrl.hostname.toLowerCase().replace(/^www\./, "");
    const { title, artist } = extractSongTitleAndArtist(hit.title, sourceDomain);
    if (!title) continue;

    const titleArtistKey = normalizeSongTitleArtistKey(title, artist);
    const fallbackSummary = `External worship metadata for "${title}" from ${sourceDomain} matching ${input.passageReference} (lyrics intentionally excluded).`;
    const themeSummary = sanitizeSongMetadataText(hit.snippet, fallbackSummary);
    const rawScore = typeof hit.score === "number" && Number.isFinite(hit.score)
      ? hit.score
      : 0.5;

    const existing =
      byCanonicalUrl.get(canonicalUrl) ??
      (titleArtistKey !== "::" ? byTitleArtist.get(titleArtistKey) : undefined);

    if (existing) {
      existing.queryRoles.add(hit.queryRole);
      if (rawScore > existing.rawScore) {
        existing.rawScore = rawScore;
        if (!existing.themeSummary || existing.themeSummary.startsWith("External worship metadata")) {
          existing.themeSummary = themeSummary;
        }
      }
      continue;
    }

    if (records.length >= input.maxCandidates) {
      continue;
    }

    const record: InternalPoolRecord = {
      canonicalUrl,
      titleArtistKey,
      title,
      artist,
      externalUrl: safeUrl,
      sourceTitle: hit.title.trim() || title,
      sourceDomain,
      themeSummary,
      rawScore,
      queryRoles: new Set([hit.queryRole]),
    };

    records.push(record);
    byCanonicalUrl.set(canonicalUrl, record);
    if (titleArtistKey !== "::") {
      byTitleArtist.set(titleArtistKey, record);
    }
  }

  const passageTokens = Array.from(
    new Set([
      ...extractTokens(input.passageReference),
      ...extractTokens(input.coreMessage),
    ])
  ).slice(0, 12);

  const keywordByRole: Record<KeywordRole, PlannerKeyword> = {
    primary: input.keywords.primary,
    supporting_1: input.keywords.supporting[0],
    supporting_2: input.keywords.supporting[1],
  };

  const roles: KeywordRole[] = ["primary", "supporting_1", "supporting_2"];

  const scoredCandidates = records.map((record, index) => {
    const candidateId = `cand-live-${index + 1}`;
    const candidateText = `${record.title} ${record.artist} ${record.themeSummary} ${record.sourceTitle}`.toLowerCase();
    const domainBonus = getDomainBonus(record.sourceDomain);
    const matchedByPassage = record.queryRoles.has("passage");

    const roleScores = Object.fromEntries(
      roles.map((role) => [
        role,
        scoreCandidateForKeyword(
          candidateText,
          keywordByRole[role],
          passageTokens,
          record.queryRoles.has(role),
          matchedByPassage,
          record.rawScore,
          domainBonus
        ),
      ])
    ) as Record<KeywordRole, { score: number; matchedTokens: string[] }>;

    const matchedKeywordRoles = roles.filter(
      (role) =>
        record.queryRoles.has(role) || roleScores[role].matchedTokens.length > 0
    );
    const effectiveRoles: KeywordRole[] =
      matchedKeywordRoles.length > 0 ? matchedKeywordRoles : ["primary"];

    const bestScore = Math.max(
      roleScores.primary.score,
      roleScores.supporting_1.score,
      roleScores.supporting_2.score
    );

    const candidate: SongCandidate = {
      id: candidateId,
      candidatePoolNumber: index + 1,
      title: record.title,
      artist: record.artist,
      externalUrl: record.externalUrl,
      catalogSourcePlaceholder: `Tavily · ${record.sourceDomain}`,
      sourceTitle: record.sourceTitle,
      sourceDomain: record.sourceDomain,
      themeSummary: record.themeSummary,
      matchedKeywordRoles: effectiveRoles,
      relevanceScoreLabel: `Pool #${index + 1} · Score ${bestScore}`,
      poolNotes: `Collected from ${record.sourceDomain} via ${Array.from(record.queryRoles).join(", ")} search (metadata & link only).`,
    };

    return { candidate, roleScores, bestScore };
  });

  const candidatePool = scoredCandidates.map((item) => item.candidate);
  const recommendations: RecommendedSong[] = [];

  for (const role of roles) {
    const keyword = keywordByRole[role];
    const rankedForRole = [...scoredCandidates]
      .sort((a, b) => {
        const diff = b.roleScores[role].score - a.roleScores[role].score;
        if (diff !== 0) return diff;
        return b.bestScore - a.bestScore;
      })
      .slice(0, input.topPerKeyword);

    rankedForRole.forEach((entry, idx) => {
      const rank = (idx + 1) as 1 | 2 | 3 | 4 | 5;
      const { score, matchedTokens } = entry.roleScores[role];
      const tokenSummary =
        matchedTokens.length > 0
          ? `matched terms (${matchedTokens.slice(0, 4).join(", ")})`
          : "thematic & passage query match";

      recommendations.push({
        id: `rec-live-${role}-${entry.candidate.id}`,
        candidateId: entry.candidate.id,
        keywordRole: role,
        rank,
        title: entry.candidate.title,
        artist: entry.candidate.artist,
        externalUrl: entry.candidate.externalUrl,
        catalogSourcePlaceholder: entry.candidate.catalogSourcePlaceholder,
        sourceTitle: entry.candidate.sourceTitle,
        sourceDomain: entry.candidate.sourceDomain,
        themeSummary: entry.candidate.themeSummary,
        relevanceExplanation: `Rank #${rank} (score ${score}) for "${keyword.label}" (${keyword.koreanLabel}) — ${tokenSummary} via ${entry.candidate.sourceDomain}.`,
        reviewStatus: "pending_review",
      });
    });
  }

  return { candidatePool, recommendations };
}
