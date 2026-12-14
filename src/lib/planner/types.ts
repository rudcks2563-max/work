export type PlannerSectionId =
  | "passage"
  | "study"
  | "keywords"
  | "songs"
  | "custom-songs"
  | "summary";

export type HumanReviewStatus =
  | "pending_review"
  | "approved"
  | "needs_revision";

export type KeywordRole = "primary" | "supporting_1" | "supporting_2";

export type BibleTranslationCode = "개역개정";

export type OriginalLanguage = "hebrew" | "greek" | "aramaic";

export type PlannerUserRole = "Worship Leader" | "Leadership";

export type PlanApprovalStatus =
  | "draft"
  | "leadership_review"
  | "approved_for_rehearsal";

export interface PassageFocus {
  id: string;
  reference: string;
  translation: BibleTranslationCode;
  translationReferenceNote: string;
  serviceTitle: string;
  serviceDateLabel: string;
  targetCongregation: string;
  coreMessage: string;
  pastoralContext: string;
}

export interface LexicalEntry {
  id: string;
  language: OriginalLanguage;
  lemma: string;
  transliteration: string;
  koreanGloss: string;
  englishGloss: string;
  verseRef: string;
  summary: string;
  lexicalSourcePlaceholder: string;
  lexicalSourceUrl?: string;
  suggestedKeywordCandidate: string;
  reviewStatus: HumanReviewStatus;
  reviewerNote: string;
  uncertaintyNote?: string;
}

export interface OriginalLanguageStudy {
  passageId: string;
  providerLabel: string;
  translationSource: BibleTranslationCode;
  lexicalReferencePlaceholder: string;
  researchSummary: string;
  overallReviewStatus: HumanReviewStatus;
  reviewedByRole: PlannerUserRole | "Unreviewed";
  entries: LexicalEntry[];
  generatedAt?: string;
  modelUsed?: string;
}

export interface PlannerKeyword {
  role: KeywordRole;
  label: string;
  koreanLabel: string;
  rationale: string;
  linkedLexicalIds: string[];
}

export interface KeywordStructure {
  primary: PlannerKeyword;
  supporting: [PlannerKeyword, PlannerKeyword];
}

/**
 * Song metadata and reference link only.
 * Copyrighted lyrics and unauthorized audio are intentionally excluded.
 */
export interface SongMetadata {
  id: string;
  title: string;
  artist: string;
  externalUrl: string;
  catalogSourcePlaceholder: string;
  sourceTitle?: string;
  sourceDomain?: string;
  keySignature?: string;
  tempoLabel?: string;
  themeSummary: string;
}

export interface SongCandidate extends SongMetadata {
  candidatePoolNumber: number;
  matchedKeywordRoles: KeywordRole[];
  relevanceScoreLabel: string;
  poolNotes: string;
}

export interface RecommendedSong extends SongMetadata {
  keywordRole: KeywordRole;
  rank: 1 | 2 | 3 | 4 | 5;
  candidateId: string;
  relevanceExplanation: string;
  reviewStatus: HumanReviewStatus;
}

export interface CustomSong extends SongMetadata {
  addedBy: string;
  addedByRole: PlannerUserRole | "Praise Team";
  note: string;
  flowPlacement: string;
  createdAtLabel: string;
}

export interface SelectedSetItem {
  id: string;
  sourceType: "recommended" | "candidate" | "custom";
  songId: string;
  title: string;
  artist: string;
  externalUrl: string;
  keywordRole?: KeywordRole;
  serviceSlotLabel: string;
  transitionNote: string;
}

export interface RelatedVerse {
  id: string;
  reference: string;
  translation: BibleTranslationCode;
  connectionNote: string;
}

export interface TeamRemarks {
  openingRemark: string;
  transitionScript: string;
  closingPrayerCue: string;
  teamLogisticsNote: string;
}

export interface WorshipMessagePlan {
  id: string;
  presetLabel: string;
  updatedAtLabel: string;
  activeRole: PlannerUserRole;
  approvalStatus: PlanApprovalStatus;
  passage: PassageFocus;
  study: OriginalLanguageStudy;
  keywords: KeywordStructure;
  candidatePoolTargetCount: number;
  candidatePool: SongCandidate[];
  recommendations: RecommendedSong[];
  customSongs: CustomSong[];
  selectedSet: SelectedSetItem[];
  relatedVerses: RelatedVerse[];
  remarks: TeamRemarks;
}

export type PlannerProviderErrorCode =
  | "invalid_request"
  | "provider_not_configured"
  | "upstream_error";

export interface PlannerProviderErrorPayload {
  ok: false;
  code: PlannerProviderErrorCode;
  provider: "openai" | "tavily" | "planner";
  message: string;
  requiredEnv?: string[];
  optionalEnv?: string[];
}

export interface OriginalStudySuccessPayload {
  ok: true;
  mode: "live";
  study: OriginalLanguageStudy;
}

export type OriginalStudyApiResponse =
  | OriginalStudySuccessPayload
  | PlannerProviderErrorPayload;

export interface SongDiscoverySuccessPayload {
  ok: true;
  mode: "live";
  catalogSourcePlaceholder: string;
  candidatePoolTargetCount: number;
  candidatePool: SongCandidate[];
  recommendations: RecommendedSong[];
  queriesExecuted: number;
}

export type SongDiscoveryApiResponse =
  | SongDiscoverySuccessPayload
  | PlannerProviderErrorPayload;
