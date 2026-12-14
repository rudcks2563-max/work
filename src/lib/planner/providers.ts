import {
  BibleTranslationCode,
  KeywordStructure,
  OriginalLanguageStudy,
  PassageFocus,
  RecommendedSong,
  SongCandidate,
} from "./types";

export const PLANNER_POLICY = {
  defaultBibleTranslation: "개역개정" as BibleTranslationCode,
  candidatePoolTargetCount: 100,
  topRecommendationsPerKeyword: 5,
  storeCopyrightedLyrics: false,
} as const;

export interface OriginalLanguageResearchRequest {
  passage: PassageFocus;
  translation: BibleTranslationCode;
}

export interface OriginalLanguageResearchProvider {
  readonly id: string;
  readonly displayName: string;
  readonly isFixtureOnly: boolean;
  researchPassage(
    request: OriginalLanguageResearchRequest
  ): Promise<OriginalLanguageStudy>;
}

export interface SongDiscoveryRequest {
  /** Optional explicit passage ID (e.g., "psalm-23", "john-15"). */
  passageId?: string;
  /** Passage reference string (e.g., "요한복음 15:1–8 (John 15:1–8)"). */
  passageReference: string;
  keywords: KeywordStructure;
  maxCandidates: number;
  topPerKeyword: number;
}

export interface SongDiscoveryResult {
  catalogSourcePlaceholder: string;
  candidatePoolTargetCount: number;
  candidatePool: SongCandidate[];
  recommendations: RecommendedSong[];
}

export interface SongDiscoveryProvider {
  readonly id: string;
  readonly displayName: string;
  readonly isFixtureOnly: boolean;
  discoverSongs(request: SongDiscoveryRequest): Promise<SongDiscoveryResult>;
}

/**
 * Local fixture provider boundary for MVP UI development.
 * Replace with server-side lexical research and external catalog providers in later tasks.
 */
export function createLocalResearchProvider(
  studyByPassageId: Record<string, OriginalLanguageStudy>
): OriginalLanguageResearchProvider {
  return {
    id: "local-fixture-research",
    displayName: "Local Fixture Lexical Stub (Requires Human Review)",
    isFixtureOnly: true,
    async researchPassage(request) {
      const matched = studyByPassageId[request.passage.id];
      if (matched) {
        return matched;
      }

      return {
        passageId: request.passage.id,
        providerLabel:
          "Local Fixture Draft · AI-Assisted Placeholder (No External Lexicon Connected)",
        translationSource: request.translation,
        lexicalReferencePlaceholder:
          "Lexical Ref Placeholder: BDB / Strong's / BDAG — Pending Server Provider",
        researchSummary: `No preloaded fixture study exists for "${request.passage.reference}". Connect the server-side original-language research provider in a later milestone, then verify lexical entries with a qualified reviewer.`,
        overallReviewStatus: "pending_review",
        reviewedByRole: "Unreviewed",
        entries: [],
      };
    },
  };
}

export function normalizePassageLookupKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ");
}

export interface LocalSongDiscoveryOptions {
  /**
   * Optional normalized-or-raw passage reference aliases mapping to a key in
   * `discoveryByPassageId` (e.g., "요한복음 15:1–8 (john 15:1–8)" -> "john-15").
   */
  passageIdByReference?: Record<string, string>;
}

/**
 * Local fixture boundary for the 100-candidate collection and top-5 ranking flow.
 * External catalog connectors must supply metadata and links only (never lyrics).
 *
 * Invariant: `discoverSongs(request)` resolves deterministically from
 * `request.passageId` or `request.passageReference` (exact or normalized key /
 * alias lookup). On an unrecognized passage it MUST return an empty result
 * rather than falling back to another passage's fixture pool.
 */
export function createLocalSongDiscoveryProvider(
  discoveryByPassageId: Record<string, SongDiscoveryResult>,
  options: LocalSongDiscoveryOptions = {}
): SongDiscoveryProvider {
  const normalizedFixtures = new Map<string, SongDiscoveryResult>();
  for (const [key, result] of Object.entries(discoveryByPassageId)) {
    normalizedFixtures.set(normalizePassageLookupKey(key), result);
  }

  const normalizedAliases = new Map<string, string>();
  if (options.passageIdByReference) {
    for (const [reference, passageId] of Object.entries(
      options.passageIdByReference
    )) {
      normalizedAliases.set(
        normalizePassageLookupKey(reference),
        normalizePassageLookupKey(passageId)
      );
    }
  }

  const resolveDiscoveryResult = (
    request: SongDiscoveryRequest
  ): SongDiscoveryResult | undefined => {
    const candidateKeys: string[] = [];

    if (request.passageId) {
      candidateKeys.push(request.passageId);
    }
    if (request.passageReference) {
      candidateKeys.push(request.passageReference);
    }

    for (const rawKey of candidateKeys) {
      if (Object.prototype.hasOwnProperty.call(discoveryByPassageId, rawKey)) {
        return discoveryByPassageId[rawKey];
      }

      const normalizedKey = normalizePassageLookupKey(rawKey);
      const directMatch = normalizedFixtures.get(normalizedKey);
      if (directMatch) {
        return directMatch;
      }

      const aliasedId = normalizedAliases.get(normalizedKey);
      if (aliasedId) {
        const aliasedMatch = normalizedFixtures.get(aliasedId);
        if (aliasedMatch) {
          return aliasedMatch;
        }
      }
    }

    return undefined;
  };

  return {
    id: "local-fixture-song-catalog",
    displayName: "Local Fixture Song Metadata Stub (No Lyrics Stored)",
    isFixtureOnly: true,
    async discoverSongs(request) {
      const matched = resolveDiscoveryResult(request);
      if (matched) {
        return matched;
      }

      return {
        catalogSourcePlaceholder:
          "Catalog Placeholder: External Worship Index (Metadata & Links Only)",
        candidatePoolTargetCount: Math.min(
          request.maxCandidates,
          PLANNER_POLICY.candidatePoolTargetCount
        ),
        candidatePool: [],
        recommendations: [],
      };
    },
  };
}
