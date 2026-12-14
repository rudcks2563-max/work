"use client";

import { useMemo, useState } from "react";
import { KEYWORD_ROLE_META } from "@/lib/planner/fixtures";
import {
  HumanReviewStatus,
  KeywordRole,
  KeywordStructure,
  RecommendedSong,
  SelectedSetItem,
  SongCandidate,
} from "@/lib/planner/types";
import type { ProviderUiState } from "./OriginalStudySection";
import {
  ReviewStatusBadge,
  ReviewStatusSelect,
  SourcePlaceholderPill,
} from "./ReviewBadge";

interface SongsDiscoverySectionProps {
  keywords: KeywordStructure;
  candidatePoolTargetCount: number;
  candidatePool: SongCandidate[];
  recommendations: RecommendedSong[];
  selectedSet: SelectedSetItem[];
  sourceMode: "fixture" | "live";
  providerState: ProviderUiState;
  onRunLiveDiscovery: () => void;
  onFallbackToFixture: () => void;
  onUpdateRecommendationReview: (
    songId: string,
    status: HumanReviewStatus
  ) => void;
  onToggleSongInSet: (
    song: {
      id: string;
      title: string;
      artist: string;
      externalUrl: string;
      keywordRole?: KeywordRole;
    },
    sourceType: "recommended" | "candidate"
  ) => void;
  onPrev: () => void;
  onNext: () => void;
}

function isSafeExternalUrl(url: string): boolean {
  return url.startsWith("https://") || url.startsWith("http://");
}

export function SongsDiscoverySection({
  keywords,
  candidatePoolTargetCount,
  candidatePool,
  recommendations,
  selectedSet,
  sourceMode,
  providerState,
  onRunLiveDiscovery,
  onFallbackToFixture,
  onUpdateRecommendationReview,
  onToggleSongInSet,
  onPrev,
  onNext,
}: SongsDiscoverySectionProps) {
  const [activeKeywordTab, setActiveKeywordTab] = useState<
    KeywordRole | "all"
  >("primary");
  const [poolSearch, setPoolSearch] = useState("");
  const [poolRoleFilter, setPoolRoleFilter] = useState<KeywordRole | "all">(
    "all"
  );

  const isLoading = providerState.status === "loading";

  const keywordLabelByRole: Record<KeywordRole, string> = {
    primary: keywords.primary.label,
    supporting_1: keywords.supporting[0].label,
    supporting_2: keywords.supporting[1].label,
  };

  const selectedSongIds = useMemo(
    () => new Set(selectedSet.map((item) => item.songId)),
    [selectedSet]
  );

  const visibleRecommendations = useMemo(() => {
    const filtered =
      activeKeywordTab === "all"
        ? recommendations
        : recommendations.filter((rec) => rec.keywordRole === activeKeywordTab);
    return [...filtered].sort((a, b) => a.rank - b.rank);
  }, [activeKeywordTab, recommendations]);

  const filteredCandidates = useMemo(() => {
    const q = poolSearch.trim().toLowerCase();
    return candidatePool.filter((cand) => {
      const roleMatch =
        poolRoleFilter === "all" ||
        cand.matchedKeywordRoles.includes(poolRoleFilter);
      if (!roleMatch) return false;
      if (!q) return true;
      return (
        cand.title.toLowerCase().includes(q) ||
        cand.artist.toLowerCase().includes(q) ||
        cand.themeSummary.toLowerCase().includes(q)
      );
    });
  }, [candidatePool, poolRoleFilter, poolSearch]);

  return (
    <section
      id="songs"
      aria-labelledby="songs-heading"
      className="scroll-mt-28 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Step 4 · Song Discovery &amp; Human Relevance Review
          </p>
          <h2
            id="songs-heading"
            className="mt-1 text-xl font-semibold tracking-tight text-stone-900"
          >
            Top-5 Recommendations &amp; Candidate Pool
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Run external metadata search across your passage and 1+2 keywords,
            or work in local fixture mode. Songs store metadata, theme
            summaries, and external links only—never copyrighted lyrics or audio.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              sourceMode === "live"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-stone-300 bg-stone-100 text-stone-700"
            }`}
          >
            {sourceMode === "live" ? "Live Tavily Search" : "Local Fixture Mode"}
          </span>
          <span className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700">
            Metadata &amp; Links Only · No Lyrics
          </span>
        </div>
      </div>

      {/* Live Discovery Actions & Status */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/80 p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-stone-900">
            External Worship Catalog Discovery
          </p>
          <p className="text-[11px] text-stone-600">
            Queries{" "}
            <code className="rounded bg-stone-200/70 px-1 py-0.5 text-[10px]">
              /api/planner/song-discovery
            </code>{" "}
            for up to {candidatePoolTargetCount} deduplicated candidates and top 5
            per keyword. Custom team songs stay untouched.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={onRunLiveDiscovery}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Searching Song Catalogs..." : "Run Live Song Discovery"}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onFallbackToFixture}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-60"
          >
            Use Local Fixture Catalog
          </button>
        </div>
      </div>

      {providerState.status === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-950"
        >
          Searching external worship catalogs via Tavily, deduplicating
          candidates, and scoring relevance for your 1+2 keywords...
        </div>
      )}

      {providerState.status === "not_configured" && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wide text-amber-900">
                Provider Not Configured · Staying in Fixture Mode
              </p>
              <p className="leading-relaxed">{providerState.message}</p>
              <p className="font-mono text-[11px] text-amber-900/90">
                Server env required:{" "}
                {(providerState.requiredEnv ?? ["TAVILY_API_KEY"]).join(", ")}
              </p>
            </div>
            <button
              type="button"
              onClick={onFallbackToFixture}
              className="shrink-0 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
            >
              Restore Local Fixture
            </button>
          </div>
        </div>
      )}

      {providerState.status === "error" && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-950"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wide text-rose-900">
                Song Discovery Request Failed
              </p>
              <p className="leading-relaxed">{providerState.message}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRunLiveDiscovery}
                className="rounded-lg bg-rose-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={onFallbackToFixture}
                className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
              >
                Use Fixture Fallback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ZONE A: TOP-5 RECOMMENDATIONS */}
      <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/25 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-emerald-900 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                Top 5 Ranked
              </span>
              <h3 className="text-base font-semibold text-stone-900">
                Keyword-Grouped Song Recommendations
              </h3>
            </div>
            <p className="mt-1 text-xs text-stone-600">
              Top five matches for each of the three keywords. Each entry shows
              relevance reasoning, catalog source, and human-review status.
            </p>
          </div>
          <span className="text-xs font-medium text-emerald-900">
            Showing {visibleRecommendations.length} of {recommendations.length}{" "}
            ranked
          </span>
        </div>

        {/* Keyword Tabs */}
        <div
          role="tablist"
          aria-label="Filter top recommendations by keyword"
          className="mt-4 flex flex-wrap gap-2"
        >
          {(["primary", "supporting_1", "supporting_2", "all"] as const).map(
            (tab) => {
              const isActive = activeKeywordTab === tab;
              const label =
                tab === "all"
                  ? `All Top Ranked (${recommendations.length})`
                  : `${KEYWORD_ROLE_META[tab].shortTitle}: ${keywordLabelByRole[tab]}`;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveKeywordTab(tab)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "border-emerald-800 bg-emerald-900 text-white shadow-xs"
                      : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  {label}
                </button>
              );
            }
          )}
        </div>

        {/* Top-5 Recommendation Cards */}
        <div className="mt-4 space-y-3">
          {visibleRecommendations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white p-4 text-xs text-stone-600">
              No ranked recommendations loaded for this keyword filter yet. Run
              live song discovery above or switch to a preset fixture plan.
            </div>
          ) : (
            visibleRecommendations.map((song) => {
              const inSet = selectedSongIds.has(song.id);
              const safeLink = isSafeExternalUrl(song.externalUrl);
              return (
                <article
                  key={song.id}
                  className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 items-center rounded-md bg-emerald-900 px-2 text-xs font-bold text-white">
                          #{song.rank}
                        </span>
                        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-900">
                          {KEYWORD_ROLE_META[song.keywordRole].shortTitle} ·{" "}
                          {keywordLabelByRole[song.keywordRole]}
                        </span>
                        {song.keySignature && (
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                            Key {song.keySignature}
                          </span>
                        )}
                        {song.tempoLabel && (
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                            {song.tempoLabel}
                          </span>
                        )}
                      </div>

                      <h4 className="mt-2 text-base font-semibold text-stone-900">
                        {song.title}
                      </h4>
                      <p className="text-xs font-medium text-stone-600">
                        {song.artist}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ReviewStatusBadge status={song.reviewStatus} />
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSongInSet(
                            {
                              id: song.id,
                              title: song.title,
                              artist: song.artist,
                              externalUrl: song.externalUrl,
                              keywordRole: song.keywordRole,
                            },
                            "recommended"
                          )
                        }
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          inSet
                            ? "border border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                            : "bg-stone-900 text-white hover:bg-stone-800"
                        }`}
                      >
                        {inSet ? "In Worship Flow (Remove)" : "+ Add to Flow"}
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-stone-700">
                    <span className="font-semibold text-stone-900">
                      Theme summary:{" "}
                    </span>
                    {song.themeSummary}
                  </p>

                  <div className="mt-2 rounded-lg border border-amber-200/80 bg-amber-50/50 px-3 py-2 text-xs text-stone-800">
                    <span className="font-semibold text-amber-950">
                      Relevance explanation:{" "}
                    </span>
                    {song.relevanceExplanation}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <SourcePlaceholderPill
                        label="Catalog"
                        text={song.catalogSourcePlaceholder}
                      />
                      {safeLink && (
                        <a
                          href={song.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-800 transition hover:border-emerald-700 hover:text-emerald-900"
                        >
                          Reference Link
                          <span aria-hidden="true">-&gt;</span>
                        </a>
                      )}
                    </div>

                    <ReviewStatusSelect
                      status={song.reviewStatus}
                      onChange={(next) =>
                        onUpdateRecommendationReview(song.id, next)
                      }
                      ariaLabel={`Review status for ${song.title}`}
                    />
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* VISUAL SEPARATOR */}
      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <div className="h-px flex-1 border-t border-dashed border-stone-300" />
        <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
          Separated Pool · Deduplicated Candidates
        </span>
        <div className="h-px flex-1 border-t border-dashed border-stone-300" />
      </div>

      {/* ZONE B: SEPARATED CANDIDATE SONG POOL */}
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/90 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-700 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                Candidate Pool
              </span>
              <h3 className="text-base font-semibold text-slate-900">
                Broader Candidate Collection (Deduplicated Metadata Pool)
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Visually separated from the Top-5 recommendations above and
              team-added custom songs below. External search collects and
              deduplicates up to {candidatePoolTargetCount} metadata candidates
              before ranking.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-right text-xs">
            <div className="font-semibold text-slate-900">
              {candidatePool.length}{" "}
              {sourceMode === "live" ? "live" : "fixture"} candidates shown
            </div>
            <div className="text-[11px] text-slate-500">
              Policy target: up to {candidatePoolTargetCount} candidates
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input
            type="search"
            value={poolSearch}
            onChange={(e) => setPoolSearch(e.target.value)}
            placeholder="Filter candidate pool by title, artist, or theme..."
            aria-label="Filter candidate song pool"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-600/20"
          />
          <select
            aria-label="Filter candidate pool by keyword"
            value={poolRoleFilter}
            onChange={(e) =>
              setPoolRoleFilter(e.target.value as KeywordRole | "all")
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-slate-600 focus:outline-none"
          >
            <option value="all">All Keywords</option>
            <option value="primary">
              Primary: {keywords.primary.label}
            </option>
            <option value="supporting_1">
              Supporting 1: {keywords.supporting[0].label}
            </option>
            <option value="supporting_2">
              Supporting 2: {keywords.supporting[1].label}
            </option>
          </select>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {filteredCandidates.length === 0 ? (
            <div className="col-span-full rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
              No candidate pool songs match the current filter.
            </div>
          ) : (
            filteredCandidates.map((cand) => {
              const inSet = selectedSongIds.has(cand.id);
              const safeLink = isSafeExternalUrl(cand.externalUrl);
              return (
                <article
                  key={cand.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                        Pool #{cand.candidatePoolNumber}
                      </span>
                      <span className="text-[11px] font-medium text-slate-600">
                        {cand.relevanceScoreLabel}
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-slate-900">
                      {cand.title}
                    </h4>
                    <p className="text-xs text-slate-600">{cand.artist}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">
                      {cand.themeSummary}
                    </p>
                    <p className="mt-1.5 rounded-md bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                      <span className="font-semibold">Why in pool: </span>
                      {cand.poolNotes}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {safeLink && (
                        <a
                          href={cand.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-medium text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-950"
                        >
                          Catalog Link
                        </a>
                      )}
                      <span className="text-[11px] text-slate-400">|</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {cand.catalogSourcePlaceholder}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSongInSet(
                          {
                            id: cand.id,
                            title: cand.title,
                            artist: cand.artist,
                            externalUrl: cand.externalUrl,
                            keywordRole: cand.matchedKeywordRoles[0],
                          },
                          "candidate"
                        )
                      }
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        inSet
                          ? "border border-slate-400 bg-slate-100 text-slate-900"
                          : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                      }`}
                    >
                      {inSet ? "In Flow (Remove)" : "Use from Pool"}
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <span aria-hidden="true">&lt;-</span>
          Back to Keywords
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Continue to Team Custom Songs
          <span aria-hidden="true">-&gt;</span>
        </button>
      </div>
    </section>
  );
}
