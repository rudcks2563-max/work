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

/**
 * Local fixture boundary for the 100-candidate collection and top-5 ranking flow.
 * External catalog connectors must supply metadata and links only (never lyrics).
 */
export function createLocalSongDiscoveryProvider(
  discoveryByPassageId: Record<string, SongDiscoveryResult>
): SongDiscoveryProvider {
  return {
    id: "local-fixture-song-catalog",
    displayName: "Local Fixture Song Metadata Stub (No Lyrics Stored)",
    isFixtureOnly: true,
    async discoverSongs(request) {
      const matched = Object.values(discoveryByPassageId)[0];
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
