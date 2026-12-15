"use client";

import { useRef, useState } from "react";
import {
  PLANNER_POLICY,
} from "@/lib/planner/providers";
import {
  localFixtureResearchProvider,
  localFixtureSongProvider,
} from "@/lib/planner/fixtures";
import {
  CustomSong,
  HumanReviewStatus,
  KeywordRole,
  KeywordStructure,
  OriginalLanguageStudy,
  OriginalStudyApiResponse,
  PassageFocus,
  PlanApprovalStatus,
  PlannerSectionId,
  PlannerUserRole,
  RelatedVerse,
  SongDiscoveryApiResponse,
  TeamRemarks,
  WorshipMessagePlan,
} from "@/lib/planner/types";
import { PassageSection } from "./PassageSection";
import {
  OriginalStudySection,
  type ProviderUiState,
} from "./OriginalStudySection";
import { KeywordsSection } from "./KeywordsSection";
import { SongsDiscoverySection } from "./SongsDiscoverySection";
import { CustomSongsSection } from "./CustomSongsSection";
import { PlanSummarySection } from "./PlanSummarySection";
import { PersistentSummaryRail } from "./PersistentSummaryRail";

const SECTION_STEPS: Array<{
  id: PlannerSectionId;
  stepNumber: number;
  label: string;
}> = [
  { id: "passage", stepNumber: 1, label: "Passage" },
  { id: "study", stepNumber: 2, label: "Original Study" },
  { id: "keywords", stepNumber: 3, label: "Keywords (1+2)" },
  { id: "songs", stepNumber: 4, label: "Songs & Pool" },
  { id: "custom-songs", stepNumber: 5, label: "Custom Songs" },
  { id: "summary", stepNumber: 6, label: "Plan Summary" },
];

function clonePlan(plan: WorshipMessagePlan): WorshipMessagePlan {
  return structuredClone(plan);
}

export function WorshipPlannerWorkspace({
  initialPlans,
}: {
  initialPlans: WorshipMessagePlan[];
}) {
  const [plansById, setPlansById] = useState<Record<string, WorshipMessagePlan>>(
    () =>
      Object.fromEntries(initialPlans.map((plan) => [plan.id, clonePlan(plan)]))
  );
  const [activePlanId, setActivePlanId] = useState<string>(initialPlans[0].id);
  const [activeSection, setActiveSection] =
    useState<PlannerSectionId>("passage");
  const [viewMode, setViewMode] = useState<"all" | "focused">("all");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [studyModeByPlanId, setStudyModeByPlanId] = useState<
    Record<string, "fixture" | "live">
  >({});
  const [songsModeByPlanId, setSongsModeByPlanId] = useState<
    Record<string, "fixture" | "live">
  >({});
  const [studyProviderStateByPlanId, setStudyProviderStateByPlanId] = useState<
    Record<string, ProviderUiState>
  >({});
  const [songsProviderStateByPlanId, setSongsProviderStateByPlanId] = useState<
    Record<string, ProviderUiState>
  >({});
  const nextIdCounterRef = useRef(1);

  const plan = plansById[activePlanId] ?? initialPlans[0];
  const currentStudyMode = studyModeByPlanId[plan.id] ?? "fixture";
  const currentSongsMode = songsModeByPlanId[plan.id] ?? "fixture";
  const currentStudyProviderState: ProviderUiState =
    studyProviderStateByPlanId[plan.id] ?? { status: "idle" };
  const currentSongsProviderState: ProviderUiState =
    songsProviderStateByPlanId[plan.id] ?? { status: "idle" };

  const updateCurrentPlan = (
    updater: (current: WorshipMessagePlan) => WorshipMessagePlan
  ) => {
    setPlansById((prev) => ({
      ...prev,
      [plan.id]: updater(prev[plan.id]),
    }));
  };

  const navigateToSection = (sectionId: PlannerSectionId) => {
    setActiveSection(sectionId);
    if (viewMode === "all") {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePassageChange = (passage: PassageFocus) => {
    updateCurrentPlan((current) => ({ ...current, passage }));
  };

  const handleStudyChange = (study: OriginalLanguageStudy) => {
    updateCurrentPlan((current) => ({ ...current, study }));
  };

  const handleApplyTermToKeyword = (
    role: KeywordRole,
    suggestedLabel: string,
    lexicalId: string
  ) => {
    const cleanMatch = suggestedLabel.match(/^(.+?)\s*\((.+?)\)$/);
    const englishPart = cleanMatch ? cleanMatch[1].trim() : suggestedLabel;
    const koreanPart = cleanMatch ? cleanMatch[2].trim() : suggestedLabel;

    updateCurrentPlan((current) => {
      if (role === "primary") {
        return {
          ...current,
          keywords: {
            ...current.keywords,
            primary: {
              ...current.keywords.primary,
              label: englishPart,
              koreanLabel: koreanPart,
              linkedLexicalIds: Array.from(
                new Set([
                  ...current.keywords.primary.linkedLexicalIds,
                  lexicalId,
                ])
              ),
            },
          },
        };
      }

      const idx = role === "supporting_1" ? 0 : 1;
      const updatedSupporting: KeywordStructure["supporting"] = [
        idx === 0
          ? {
              ...current.keywords.supporting[0],
              label: englishPart,
              koreanLabel: koreanPart,
              linkedLexicalIds: Array.from(
                new Set([
                  ...current.keywords.supporting[0].linkedLexicalIds,
                  lexicalId,
                ])
              ),
            }
          : current.keywords.supporting[0],
        idx === 1
          ? {
              ...current.keywords.supporting[1],
              label: englishPart,
              koreanLabel: koreanPart,
              linkedLexicalIds: Array.from(
                new Set([
                  ...current.keywords.supporting[1].linkedLexicalIds,
                  lexicalId,
                ])
              ),
            }
          : current.keywords.supporting[1],
      ];

      return {
        ...current,
        keywords: {
          ...current.keywords,
          supporting: updatedSupporting,
        },
      };
    });

    setStatusBanner(`Applied study term "${englishPart}" to ${role.replace("_", " ")}.`);
  };

  const handleKeywordsChange = (keywords: KeywordStructure) => {
    updateCurrentPlan((current) => ({ ...current, keywords }));
  };

  const handleUpdateRecommendationReview = (
    songId: string,
    reviewStatus: HumanReviewStatus
  ) => {
    updateCurrentPlan((current) => ({
      ...current,
      recommendations: current.recommendations.map((rec) =>
        rec.id === songId ? { ...rec, reviewStatus } : rec
      ),
    }));
  };

  const handleToggleSongInSet = (
    song: {
      id: string;
      title: string;
      artist: string;
      externalUrl: string;
      keywordRole?: KeywordRole;
    },
    sourceType: "recommended" | "candidate" | "custom",
    defaultSlot?: string
  ) => {
    updateCurrentPlan((current) => {
      const exists = current.selectedSet.some(
        (item) => item.songId === song.id
      );
      if (exists) {
        return {
          ...current,
          selectedSet: current.selectedSet.filter(
            (item) => item.songId !== song.id
          ),
        };
      }

      const seq = nextIdCounterRef.current++;
      return {
        ...current,
        selectedSet: [
          ...current.selectedSet,
          {
            id: `set-added-${seq}`,
            sourceType,
            songId: song.id,
            title: song.title,
            artist: song.artist,
            externalUrl: song.externalUrl,
            keywordRole: song.keywordRole,
            serviceSlotLabel:
              defaultSlot ??
              `${current.selectedSet.length + 1} · Worship Selection`,
            transitionNote: "",
          },
        ],
      };
    });
  };

  const handleAddCustomSong = (
    newSong: Omit<CustomSong, "id" | "createdAtLabel">
  ) => {
    const seq = nextIdCounterRef.current++;
    const created: CustomSong = {
      ...newSong,
      id: `custom-added-${seq}`,
      createdAtLabel: "Added in Current Session",
    };

    updateCurrentPlan((current) => ({
      ...current,
      // Stored strictly in customSongs; recommendations remain completely untouched.
      customSongs: [...current.customSongs, created],
    }));

    setStatusBanner(
      `Added custom song "${created.title}" without modifying Top-5 recommendations.`
    );
  };

  const handleRemoveCustomSong = (songId: string) => {
    updateCurrentPlan((current) => ({
      ...current,
      customSongs: current.customSongs.filter((song) => song.id !== songId),
      selectedSet: current.selectedSet.filter((item) => item.songId !== songId),
    }));
  };

  const handleUpdateRemarks = (remarks: TeamRemarks) => {
    updateCurrentPlan((current) => ({ ...current, remarks }));
  };

  const handleAddRelatedVerse = (verse: Omit<RelatedVerse, "id">) => {
    const seq = nextIdCounterRef.current++;
    updateCurrentPlan((current) => ({
      ...current,
      relatedVerses: [
        ...current.relatedVerses,
        { ...verse, id: `verse-added-${seq}` },
      ],
    }));
  };

  const handleRemoveRelatedVerse = (id: string) => {
    updateCurrentPlan((current) => ({
      ...current,
      relatedVerses: current.relatedVerses.filter((v) => v.id !== id),
    }));
  };

  const handleMoveSetItem = (index: number, direction: -1 | 1) => {
    updateCurrentPlan((current) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.selectedSet.length) {
        return current;
      }
      const next = [...current.selectedSet];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...current, selectedSet: next };
    });
  };

  const handleRemoveSetItem = (id: string) => {
    updateCurrentPlan((current) => ({
      ...current,
      selectedSet: current.selectedSet.filter((item) => item.id !== id),
    }));
  };

  const handleUpdateSetItemSlot = (id: string, serviceSlotLabel: string) => {
    updateCurrentPlan((current) => ({
      ...current,
      selectedSet: current.selectedSet.map((item) =>
        item.id === id ? { ...item, serviceSlotLabel } : item
      ),
    }));
  };

  const handleChangeApprovalStatus = (approvalStatus: PlanApprovalStatus) => {
    updateCurrentPlan((current) => ({ ...current, approvalStatus }));
  };

  const handleRoleChange = (activeRole: PlannerUserRole) => {
    updateCurrentPlan((current) => ({ ...current, activeRole }));
  };

  const handleRunLiveOriginalStudy = async () => {
    const targetPlanId = plan.id;
    setStudyProviderStateByPlanId((prev) => ({
      ...prev,
      [targetPlanId]: { status: "loading" },
    }));

    try {
      const response = await fetch("/api/planner/original-study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passage: plan.passage,
          translation: plan.passage.translation,
        }),
      });

      const payload = (await response.json()) as OriginalStudyApiResponse;
      if (!response.ok || !payload.ok) {
        if (!payload.ok && payload.code === "provider_not_configured") {
          setStudyProviderStateByPlanId((prev) => ({
            ...prev,
            [targetPlanId]: {
              status: "not_configured",
              message: payload.message,
              requiredEnv: payload.requiredEnv,
              optionalEnv: payload.optionalEnv,
            },
          }));
          return;
        }

        setStudyProviderStateByPlanId((prev) => ({
          ...prev,
          [targetPlanId]: {
            status: "error",
            message: !payload.ok
              ? payload.message
              : "Unable to load live original-language research.",
          },
        }));
        return;
      }

      setPlansById((prev) => ({
        ...prev,
        [targetPlanId]: {
          ...prev[targetPlanId],
          study: payload.study,
        },
      }));
      setStudyModeByPlanId((prev) => ({ ...prev, [targetPlanId]: "live" }));
      setStudyProviderStateByPlanId((prev) => ({
        ...prev,
        [targetPlanId]: { status: "success" },
      }));
      setStatusBanner(
        `Loaded live Gemini lexical study draft (${payload.study.entries.length} entries, pending human review).`
      );
    } catch {
      setStudyProviderStateByPlanId((prev) => ({
        ...prev,
        [targetPlanId]: {
          status: "error",
          message:
            "Network error while contacting /api/planner/original-study. You can retry or continue with local fixtures.",
        },
      }));
    }
  };

  const handleFallbackStudyToFixture = async () => {
    const targetPlanId = plan.id;
    const fixtureStudy = await localFixtureResearchProvider.researchPassage({
      passage: plan.passage,
      translation: plan.passage.translation,
    });
    setPlansById((prev) => ({
      ...prev,
      [targetPlanId]: {
        ...prev[targetPlanId],
        study: structuredClone(fixtureStudy),
      },
    }));
    setStudyModeByPlanId((prev) => ({ ...prev, [targetPlanId]: "fixture" }));
    setStudyProviderStateByPlanId((prev) => ({
      ...prev,
      [targetPlanId]: { status: "idle" },
    }));
    setStatusBanner("Switched Original-Language Study to local fixture mode.");
  };

  const handleRunLiveSongDiscovery = async () => {
    const targetPlanId = plan.id;
    setSongsProviderStateByPlanId((prev) => ({
      ...prev,
      [targetPlanId]: { status: "loading" },
    }));

    try {
      const response = await fetch("/api/planner/song-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passageId: plan.passage.id,
          passageReference: plan.passage.reference,
          coreMessage: plan.passage.coreMessage,
          keywords: plan.keywords,
          maxCandidates: PLANNER_POLICY.candidatePoolTargetCount,
          topPerKeyword: PLANNER_POLICY.topRecommendationsPerKeyword,
        }),
      });

      const payload = (await response.json()) as SongDiscoveryApiResponse;
      if (!response.ok || !payload.ok) {
        if (!payload.ok && payload.code === "provider_not_configured") {
          setSongsProviderStateByPlanId((prev) => ({
            ...prev,
            [targetPlanId]: {
              status: "not_configured",
              message: payload.message,
              requiredEnv: payload.requiredEnv,
            },
          }));
          return;
        }

        setSongsProviderStateByPlanId((prev) => ({
          ...prev,
          [targetPlanId]: {
            status: "error",
            message: !payload.ok
              ? payload.message
              : "Unable to run external song discovery.",
          },
        }));
        return;
      }

      setPlansById((prev) => ({
        ...prev,
        [targetPlanId]: {
          ...prev[targetPlanId],
          candidatePoolTargetCount: payload.candidatePoolTargetCount,
          candidatePool: payload.candidatePool,
          recommendations: payload.recommendations,
          // customSongs remains strictly isolated and untouched.
        },
      }));
      setSongsModeByPlanId((prev) => ({ ...prev, [targetPlanId]: "live" }));
      setSongsProviderStateByPlanId((prev) => ({
        ...prev,
        [targetPlanId]: { status: "success" },
      }));
      setStatusBanner(
        `Loaded ${payload.candidatePool.length} deduplicated song candidates and ${payload.recommendations.length} ranked recommendations. Custom team songs preserved.`
      );
    } catch {
      setSongsProviderStateByPlanId((prev) => ({
        ...prev,
        [targetPlanId]: {
          status: "error",
          message:
            "Network error while contacting /api/planner/song-discovery. You can retry or continue with local fixtures.",
        },
      }));
    }
  };

  const handleFallbackSongsToFixture = async () => {
    const targetPlanId = plan.id;
    const fixtureDiscovery = await localFixtureSongProvider.discoverSongs({
      passageId: plan.passage.id,
      passageReference: plan.passage.reference,
      keywords: plan.keywords,
      maxCandidates: PLANNER_POLICY.candidatePoolTargetCount,
      topPerKeyword: PLANNER_POLICY.topRecommendationsPerKeyword,
    });
    setPlansById((prev) => ({
      ...prev,
      [targetPlanId]: {
        ...prev[targetPlanId],
        candidatePoolTargetCount: fixtureDiscovery.candidatePoolTargetCount,
        candidatePool: structuredClone(fixtureDiscovery.candidatePool),
        recommendations: structuredClone(fixtureDiscovery.recommendations),
        // customSongs remains strictly isolated and untouched.
      },
    }));
    setSongsModeByPlanId((prev) => ({ ...prev, [targetPlanId]: "fixture" }));
    setSongsProviderStateByPlanId((prev) => ({
      ...prev,
      [targetPlanId]: { status: "idle" },
    }));
    setStatusBanner(
      "Switched Song Discovery to local fixture catalog (custom team songs preserved)."
    );
  };

  const workspaceModeLabel =
    currentStudyMode === "live" && currentSongsMode === "live"
      ? "Live Server Providers"
      : currentStudyMode === "live" || currentSongsMode === "live"
        ? "Live + Fixture Mode"
        : "Local Fixtures";

  const shouldShowSection = (sectionId: PlannerSectionId) =>
    viewMode === "all" || activeSection === sectionId;

  return (
    <div className="min-h-screen bg-[#f6f3ec] text-stone-900">
      {/* Top Application Header */}
      <header className="border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-emerald-900 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  MVP Shell
                </span>
                <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                  {workspaceModeLabel} · 개역개정 Reference · No Copyrighted Lyrics
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900">
                Praise Message Planner
              </h1>
              <p className="text-sm text-stone-600">
                Connect passage study, original-language review, three keywords,
                song discovery, and service flow in one guided workspace.
              </p>
            </div>

            {/* Workspace Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
                <span>Sample Plan:</span>
                <select
                  aria-label="Select sample worship plan preset"
                  value={plan.id}
                  onChange={(e) => setActivePlanId(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                >
                  {initialPlans.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.presetLabel}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
                <span>Role:</span>
                <select
                  aria-label="Active planning role"
                  value={plan.activeRole}
                  onChange={(e) =>
                    handleRoleChange(e.target.value as PlannerUserRole)
                  }
                  className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="Worship Leader">Worship Leader</option>
                  <option value="Leadership">Leadership</option>
                </select>
              </label>

              <div
                role="group"
                aria-label="Section display mode"
                className="inline-flex rounded-xl border border-stone-300 bg-stone-100 p-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("all")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    viewMode === "all"
                      ? "bg-white text-stone-900 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  All Sections
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("focused")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    viewMode === "focused"
                      ? "bg-white text-stone-900 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  Step-by-Step
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Guided Step Navigation */}
      <nav
        aria-label="Planner sections"
        className="sticky top-0 z-20 border-b border-stone-200 bg-[#f6f3ec]/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
          {SECTION_STEPS.map((step) => {
            const isCurrent = activeSection === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => navigateToSection(step.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  isCurrent
                    ? "border-emerald-800 bg-emerald-900 text-white shadow-xs"
                    : "border-stone-300 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50"
                }`}
              >
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                    isCurrent
                      ? "bg-white text-emerald-900"
                      : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {step.stepNumber}
                </span>
                {step.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Transient Feedback Banner */}
      {statusBanner && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-900">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="font-semibold text-emerald-800 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Two-Column Workspace */}
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8 xl:grid-cols-[minmax(0,1fr)_370px]">
        <div className="min-w-0 space-y-6">
          {shouldShowSection("passage") && (
            <PassageSection
              passage={plan.passage}
              onChange={handlePassageChange}
              onNext={() => navigateToSection("study")}
            />
          )}

          {shouldShowSection("study") && (
            <OriginalStudySection
              study={plan.study}
              activeRole={plan.activeRole}
              sourceMode={currentStudyMode}
              providerState={currentStudyProviderState}
              onRunLiveResearch={handleRunLiveOriginalStudy}
              onFallbackToFixture={handleFallbackStudyToFixture}
              onUpdateStudy={handleStudyChange}
              onApplyTermToKeyword={handleApplyTermToKeyword}
              onPrev={() => navigateToSection("passage")}
              onNext={() => navigateToSection("keywords")}
            />
          )}

          {shouldShowSection("keywords") && (
            <KeywordsSection
              keywords={plan.keywords}
              onChange={handleKeywordsChange}
              onPrev={() => navigateToSection("study")}
              onNext={() => navigateToSection("songs")}
            />
          )}

          {shouldShowSection("songs") && (
            <SongsDiscoverySection
              keywords={plan.keywords}
              candidatePoolTargetCount={plan.candidatePoolTargetCount}
              candidatePool={plan.candidatePool}
              recommendations={plan.recommendations}
              selectedSet={plan.selectedSet}
              sourceMode={currentSongsMode}
              providerState={currentSongsProviderState}
              onRunLiveDiscovery={handleRunLiveSongDiscovery}
              onFallbackToFixture={handleFallbackSongsToFixture}
              onUpdateRecommendationReview={handleUpdateRecommendationReview}
              onToggleSongInSet={(song, sourceType) =>
                handleToggleSongInSet(song, sourceType)
              }
              onPrev={() => navigateToSection("keywords")}
              onNext={() => navigateToSection("custom-songs")}
            />
          )}

          {shouldShowSection("custom-songs") && (
            <CustomSongsSection
              customSongs={plan.customSongs}
              selectedSet={plan.selectedSet}
              activeRole={plan.activeRole}
              onAddCustomSong={handleAddCustomSong}
              onRemoveCustomSong={handleRemoveCustomSong}
              onToggleCustomInSet={(song) =>
                handleToggleSongInSet(
                  {
                    id: song.id,
                    title: song.title,
                    artist: song.artist,
                    externalUrl: song.externalUrl,
                  },
                  "custom",
                  song.flowPlacement
                )
              }
              onPrev={() => navigateToSection("songs")}
              onNext={() => navigateToSection("summary")}
            />
          )}

          {shouldShowSection("summary") && (
            <PlanSummarySection
              plan={plan}
              onUpdateRemarks={handleUpdateRemarks}
              onAddRelatedVerse={handleAddRelatedVerse}
              onRemoveRelatedVerse={handleRemoveRelatedVerse}
              onMoveSetItem={handleMoveSetItem}
              onRemoveSetItem={handleRemoveSetItem}
              onUpdateSetItemSlot={handleUpdateSetItemSlot}
              onChangeApprovalStatus={handleChangeApprovalStatus}
              onPrev={() => navigateToSection("custom-songs")}
            />
          )}
        </div>

        {/* Persistent Summary Rail (stacks gracefully on mobile, sticky on desktop) */}
        <div className="min-w-0">
          <PersistentSummaryRail
            plan={plan}
            onJumpToSection={navigateToSection}
          />
        </div>
      </main>
    </div>
  );
}
